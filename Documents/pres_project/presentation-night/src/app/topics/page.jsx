'use client'

import { useEffect, useState } from 'react'
import { supabase } from '@/utils/supabase'
import { useRouter } from 'next/navigation'
import Link from 'next/link'

export default function TopicsPage() {
    const [topics, setTopics] = useState([])
    const [user, setUser] = useState(null)
    const [loading, setLoading] = useState(true)
    const [fetchError, setFetchError] = useState(null)

    // New State for Custom Topic Form
    const [isCreating, setIsCreating] = useState(false)
    const [newTitle, setNewTitle] = useState('')
    const [newDesc, setNewDesc] = useState('')

    const router = useRouter()

    useEffect(() => {
        fetchData()
    }, [])

    const fetchData = async () => {
        setLoading(true)
        setFetchError(null)

        const { data: { session } } = await supabase.auth.getSession()
        if (!session) {
            router.push('/login')
            return
        }
        setUser(session.user)

        const { data: topicsData, error } = await supabase
            .from('topics')
            .select('*')

        if (error) {
            setFetchError(error.message)
        } else if (topicsData) {
            setTopics(topicsData)
        }
        setLoading(false)
    }

    const handleClaim = async (topicId) => {
        setLoading(true)

        // Release current topic
        await supabase.from('topics').update({ claimed_by: null }).eq('claimed_by', user.id)

        // Claim new topic
        const { error } = await supabase.from('topics').update({ claimed_by: user.id }).eq('id', topicId).is('claimed_by', null)

        if (error) alert("Oops! Someone might have just grabbed that one.")
        await fetchData()
    }

    // New Function: Create & Auto-Claim Topic
    const handleCreateTopic = async (e) => {
        e.preventDefault()
        if (!newTitle.trim()) return
        setLoading(true)

        // Step 1: Release their current topic (if they have one)
        await supabase.from('topics').update({ claimed_by: null }).eq('claimed_by', user.id)

        // Step 2: Insert the new topic and claim it simultaneously
        const { error } = await supabase.from('topics').insert([
            {
                title: newTitle.trim(),
                description: newDesc.trim() || 'A custom topic created by the presenter.',
                claimed_by: user.id
            }
        ])

        if (error) {
            alert("Error creating topic. Check your database permissions.")
            console.error(error)
            setLoading(false)
            return
        }

        // Reset form and refresh list
        setNewTitle('')
        setNewDesc('')
        setIsCreating(false)
        await fetchData()
    }

    if (loading && !topics.length) {
        return (
            <div className="flex justify-center items-center min-h-screen bg-[#F5F3E9]">
                <p className="text-[#4A533E] text-lg font-medium animate-pulse">Loading topics...</p>
            </div>
        )
    }

    return (
        <div className="min-h-screen bg-[#F5F3E9] p-6 pb-20">
            <div className="max-w-2xl mx-auto pt-4 mb-8 flex justify-between items-center">
                <h1 className="text-3xl font-extrabold text-[#2D3325] tracking-tight">Available Topics</h1>
                <Link href="/" className="text-[#8E9D7B] font-semibold hover:text-[#4A533E] transition-colors bg-white/50 px-4 py-2 rounded-full shadow-sm">
                    ← Back
                </Link>
            </div>

            {fetchError && (
                <div className="max-w-2xl mx-auto p-4 mb-6 bg-red-100 text-red-700 rounded-2xl border border-red-200">
                    Database Error: {fetchError}
                </div>
            )}

            {/* --- NEW: Create Custom Topic Section --- */}
            <div className="max-w-2xl mx-auto mb-8">
                {!isCreating ? (
                    <button
                        onClick={() => setIsCreating(true)}
                        className="w-full py-4 bg-white/70 border-2 border-dashed border-[#C2CDB4] text-[#8E9D7B] font-bold rounded-[2rem] hover:bg-white hover:border-[#8E9D7B] transition-all"
                    >
                        + Pitch Your Own Topic
                    </button>
                ) : (
                    <form onSubmit={handleCreateTopic} className="p-6 bg-white/80 backdrop-blur-md rounded-[2rem] border border-[#C2CDB4] shadow-sm">
                        <h2 className="text-xl font-bold text-[#2D3325] mb-4">Create Custom Topic</h2>
                        <input
                            type="text"
                            placeholder="Topic Title"
                            value={newTitle}
                            onChange={(e) => setNewTitle(e.target.value)}
                            className="w-full mb-3 p-3 bg-[#F5F3E9] border border-[#C2CDB4] rounded-xl text-[#2D3325] focus:outline-none focus:ring-2 focus:ring-[#8E9D7B]"
                            required
                        />
                        <textarea
                            placeholder="Short Description (Optional)"
                            value={newDesc}
                            onChange={(e) => setNewDesc(e.target.value)}
                            className="w-full mb-4 p-3 bg-[#F5F3E9] border border-[#C2CDB4] rounded-xl text-[#2D3325] h-24 resize-none focus:outline-none focus:ring-2 focus:ring-[#8E9D7B]"
                        />
                        <div className="flex gap-3">
                            <button
                                type="submit"
                                disabled={loading}
                                className="flex-1 bg-[#8E9D7B] text-white font-bold py-3 rounded-xl hover:bg-[#4A533E] transition-colors"
                            >
                                Create & Claim
                            </button>
                            <button
                                type="button"
                                onClick={() => setIsCreating(false)}
                                className="px-6 bg-gray-200 text-gray-600 font-bold py-3 rounded-xl hover:bg-gray-300 transition-colors"
                            >
                                Cancel
                            </button>
                        </div>
                    </form>
                )}
            </div>

            {/* --- Existing Topics List --- */}
            <div className="grid gap-5 max-w-2xl mx-auto">
                {topics.map((topic) => {
                    const isMine = topic.claimed_by === user?.id
                    const isClaimedByOther = topic.claimed_by !== null && !isMine

                    return (
                        <div key={topic.id} className={`p-6 rounded-[2rem] backdrop-blur-md shadow-sm transition-all duration-300 ${isMine
                                ? 'bg-[#E2E6D8] border-2 border-[#8E9D7B]'
                                : 'bg-white/70 border border-white hover:border-[#C2CDB4]'
                            }`}>
                            <h2 className="text-xl font-bold text-[#2D3325] mb-2">{topic.title}</h2>
                            <p className="text-[#4A533E] text-sm mb-6 leading-relaxed">{topic.description}</p>

                            {isMine ? (
                                <button disabled className="w-full py-3 bg-[#C2CDB4] text-[#2D3325] rounded-[1.5rem] font-bold cursor-not-allowed">
                                    ✅ Your Selection
                                </button>
                            ) : isClaimedByOther ? (
                                <button disabled className="w-full py-3 bg-gray-200/50 text-gray-400 rounded-[1.5rem] font-bold cursor-not-allowed">
                                    🔒 Claimed
                                </button>
                            ) : (
                                <button
                                    onClick={() => handleClaim(topic.id)}
                                    disabled={loading}
                                    className="w-full py-3 bg-[#8E9D7B] text-white rounded-[1.5rem] font-bold hover:bg-[#4A533E] hover:shadow-md transition-all active:scale-95"
                                >
                                    Claim Topic
                                </button>
                            )}
                        </div>
                    )
                })}
            </div>
        </div>
    )
}