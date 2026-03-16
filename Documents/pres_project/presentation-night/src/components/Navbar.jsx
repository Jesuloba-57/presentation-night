'use client'

import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'
import { supabase } from '@/utils/supabase'

export default function Navbar() {
    const [user, setUser] = useState(null)
    const pathname = usePathname()
    const router = useRouter()

    useEffect(() => {
        supabase.auth.getSession().then(({ data: { session } }) => {
            setUser(session?.user || null)
        })

        const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
            setUser(session?.user || null)
        })

        return () => subscription.unsubscribe()
    }, [])

    const handleSignOut = async () => {
        await supabase.auth.signOut()
        router.push('/login')
    }

    if (pathname === '/login') return null

    return (
        <nav className="bg-[#F5F3E9] border-b border-[#C2CDB4] sticky top-0 z-50">
            {/* Notice the flex-col for mobile and sm:flex-row for desktop here */}
            <div className="max-w-4xl mx-auto px-4 py-3 flex flex-col sm:flex-row justify-between items-center gap-3 sm:gap-0">
                <Link href="/" className="text-lg sm:text-xl font-bold text-[#2D3325] hover:opacity-80 transition-opacity">
                    🎤 Presentation Night
                </Link>

                {user && (
                    <div className="flex items-center gap-5 sm:gap-6">
                        <Link
                            href="/"
                            className={`text-sm font-medium transition-colors ${pathname === '/' ? 'text-[#2D3325] border-b-2 border-[#2D3325] pb-1' : 'text-[#8E9D7B] hover:text-[#4A533E]'
                                }`}
                        >
                            Dashboard
                        </Link>
                        <Link
                            href="/topics"
                            className={`text-sm font-medium transition-colors ${pathname === '/topics' ? 'text-[#2D3325] border-b-2 border-[#2D3325] pb-1' : 'text-[#8E9D7B] hover:text-[#4A533E]'
                                }`}
                        >
                            Topics
                        </Link>
                        <button
                            onClick={handleSignOut}
                            className="text-sm font-medium text-red-500 hover:text-red-700 transition-colors"
                        >
                            Sign Out
                        </button>
                    </div>
                )}
            </div>
        </nav>
    )
}