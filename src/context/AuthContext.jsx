import { createContext, useContext, useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'

const AuthContext = createContext({})

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [profile, setProfile] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setUser(session?.user ?? null)
      if (session?.user) fetchProfile(session.user.id)
      else setLoading(false)
    })

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null)
      if (session?.user) fetchProfile(session.user.id)
      else {
        setProfile(null)
        setLoading(false)
      }
    })

    return () => subscription.unsubscribe()
  }, [])

  async function fetchProfile(userId, retries = 3) {
    for (let i = 0; i < retries; i++) {
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', userId)
        .single()

      if (data) {
        setProfile(data)
        setLoading(false)
        return
      }

      // Si no existe todavía (trigger aún no corrió), esperar y reintentar
      if (error?.code === 'PGRST116' && i < retries - 1) {
        await new Promise(r => setTimeout(r, 800))
        continue
      }

      // Si definitivamente no existe, crear perfil mínimo con role patient
      if (error?.code === 'PGRST116') {
        const { data: authUser } = await supabase.auth.getUser()
        await supabase.from('profiles').upsert({
          id: userId,
          full_name: authUser?.user?.email?.split('@')[0] || 'Usuario',
          role: 'patient'
        })
        const { data: newProfile } = await supabase
          .from('profiles').select('*').eq('id', userId).single()
        setProfile(newProfile)
      }

      setLoading(false)
      return
    }
    setLoading(false)
  }

  async function signIn(email, password) {
    const { error } = await supabase.auth.signInWithPassword({ email, password })
    return { error }
  }

  async function signOut() {
    await supabase.auth.signOut()
  }

  return (
    <AuthContext.Provider value={{ user, profile, loading, signIn, signOut }}>
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => useContext(AuthContext)
