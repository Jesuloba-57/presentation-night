'use client'

import { useEffect, useState } from 'react'
import { supabase } from '@/utils/supabase'
import Link from 'next/link'
import { useRouter } from 'next/navigation'

export default function HomePage() {
  const [user, setUser] = useState(null)
  const [myTopic, setMyTopic] = useState(null)
  const [loading, setLoading] = useState(true)
  const router = useRouter()

  useEffect(() => {
    const fetchDashboardData = async () => {
      const { data: { session } } = await supabase.auth.getSession()

      if (!session) {
        router.push('/login')
        return
      }

      setUser(session.user)

      const { data: topicData } = await supabase
        .from('topics')
        .select('*')
        .eq('claimed_by', session.user.id)
        .single()

      if (topicData) {
        setMyTopic(topicData)
      }

      setLoading(false)
    }

    fetchDashboardData()
  }, [router])

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-screen bg-[#F5F3E9]">
        <p className="text-[#4A533E] text-lg font-medium animate-pulse">Loading dashboard...</p>
      </div>
    )
  }

  const displayName = user?.email?.split('@')[0] || 'Presenter'

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-[#F5F3E9] p-6">
      <div className="max-w-md w-full bg-white/70 backdrop-blur-xl rounded-[2.5rem] shadow-sm p-8 text-center border border-white">
        <h1 className="text-3xl font-extrabold text-[#2D3325] mb-2 tracking-tight">
          Welcome, {displayName}!
        </h1>

        {myTopic ? (
          <div className="mt-8 p-6 bg-[#E2E6D8]/50 border-2 border-[#C2CDB4] rounded-[2rem] text-left shadow-inner">
            <div className="flex items-center gap-2 mb-3">
              <span className="bg-[#8E9D7B] text-white text-xs font-bold px-3 py-1 rounded-full uppercase tracking-wide">
                Locked In
              </span>
            </div>
            <h2 className="text-2xl font-bold text-[#2D3325] leading-tight mb-2">
              {myTopic.title}
            </h2>
            <p className="text-[#4A533E] text-sm leading-relaxed mb-6">
              {myTopic.description}
            </p>

            <div className="text-center pt-4 border-t border-[#C2CDB4]/50">
              <Link href="/topics" className="text-sm font-semibold text-[#8E9D7B] hover:text-[#4A533E] transition-colors">
                Change your mind? Swap topics
              </Link>
            </div>
          </div>
        ) : (
          <>
            <p className="text-base text-[#4A533E] mb-8 mt-4 leading-relaxed px-2">
              Presentation night is officially on. Lock in your subject before someone else claims the best ones.
            </p>
            <Link
              href="/topics"
              className="block w-full bg-[#8E9D7B] hover:bg-[#4A533E] text-white font-bold py-4 px-8 rounded-[1.5rem] transition-all shadow-md active:scale-95"
            >
              Select Your Topic
            </Link>
          </>
        )}
      </div>
    </div>
  )
}