'use client';

import { useState, useEffect, useRef } from 'react';
import { usePlayerState } from '@/hooks/use-player-state';
import { notFound } from 'next/navigation';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Bot, Terminal, Ghost, Cpu, Zap, Package, Target, Send, ArrowLeft } from 'lucide-react';
import Link from 'next/link';
import { callLocalEngine } from '@/hooks/use-narrative';
import { cn } from '@/lib/utils';
import { use } from 'react';

const contactIcons: Record<string, React.ReactNode> = {
    Stealth: <Ghost />,
    Hacking: <Cpu />,
    Tech: <Zap />,
    Scavenger: <Package />,
    Assassin: <Target />,
};

export default function MessageThreadPage({ params }: { params: Promise<{ contactId: string }> }) {
    const resolvedParams = use(params);
    const { contactId } = resolvedParams;
    const { playerState, addContactMessage } = usePlayerState();
    const [inputValue, setInputValue] = useState('');
    const [isTyping, setIsTyping] = useState(false);
    const bottomRef = useRef<HTMLDivElement>(null);

    // Find the contact/handler
    let contactInfo = null;
    if (contactId === 'handler') {
        contactInfo = { id: 'handler', name: playerState?.handler || 'Handler', type: 'Handler' };
    } else if (contactId === 'rival' && playerState?.rival) {
        contactInfo = { id: 'rival', name: playerState.rival.name, type: 'Rival' };
    } else {
        contactInfo = playerState?.unlockedContacts?.find((c) => c.id === contactId) || null;
    }

    const messages = playerState?.contactMessages?.[contactId] || [];

    useEffect(() => {
        bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [messages, isTyping]);

    if (!playerState) return null;
    if (!contactInfo) return notFound();

    const handleSendMessage = async (e: React.FormEvent) => {
        e.preventDefault();
        const text = inputValue.trim();
        if (!text) return;

        setInputValue('');
        addContactMessage(contactId, { role: 'user', text });
        setIsTyping(true);

        try {
            // Generate response calling local engine
            const response = await callLocalEngine('generateProactiveMessage', {
                npcName: contactInfo.name,
                npcType: contactInfo.type,
                playerState: { ...playerState, recentMessage: text },
                relationshipScore: (contactInfo as any).relationshipScore || 0,
            });
            
            if (response?.text) {
                addContactMessage(contactId, { role: 'npc', text: response.text });
            } else {
                addContactMessage(contactId, { role: 'npc', text: "..." });
            }
        } catch (error) {
            console.error(error);
            addContactMessage(contactId, { role: 'system' as any, text: "ERR: Connection dropped." });
        } finally {
            setIsTyping(false);
        }
    };

    return (
        <div className="flex flex-col h-full overflow-hidden crt-container">
            {/* Visual scanline effect */}
            <div className="crt-scanline"></div>

            <Card className="flex flex-col flex-1 border-primary/50 overflow-hidden shadow-[0_0_15px_rgba(34,197,94,0.1)] glitch-layer">
                <CardHeader className="bg-black border-b border-primary/20 pb-4 shrink-0">
                    <CardTitle className="font-headline text-primary flex items-center justify-between">
                        <div className="flex items-center gap-2">
                            <Link href="/contacts" className="hover:text-primary/70 transition-colors mr-2">
                                <ArrowLeft className="w-5 h-5" />
                            </Link>
                            {contactInfo.type === 'Handler' ? <Bot /> : contactIcons[contactInfo.type] || <Terminal />} 
                            SECURE_COMMS_LINK // {contactInfo.name.toUpperCase()}
                        </div>
                        <span className="text-sm font-mono text-primary animate-pulse">ENCRYPTED</span>
                    </CardTitle>
                </CardHeader>

                <CardContent className="p-0 bg-[#0a0a0a] flex-1 flex flex-col font-mono text-sm relative overflow-hidden">
                    <div className="flex-1 overflow-y-auto p-4 space-y-4">
                        {messages.length === 0 && (
                            <div className="text-center text-primary/50 py-10 opacity-70">
                                // NO MESSAGE HISTORY FOUND. CONNECTION ESTABLISHED.
                            </div>
                        )}
                        {messages.map((msg, i) => (
                            <div key={i} className={cn("flex flex-col", msg.role === 'user' ? "items-end" : "items-start")}>
                                <div className="text-[10px] text-primary/40 mb-1 px-1">
                                    {msg.role === 'user' ? playerState.codename : contactInfo.name} [{new Date(msg.timestamp).toLocaleTimeString()}]
                                </div>
                                <div className={cn(
                                    "px-3 py-2 rounded max-w-[85%] break-words leading-relaxed tracking-wide",
                                    msg.role === 'user' 
                                        ? "bg-primary/20 text-primary border border-primary/30 rounded-tr-none" 
                                        : "bg-black border text-primary/90 border-primary/20 rounded-tl-none shadow-[2px_2px_0_rgba(34,197,94,0.15)]"
                                )}>
                                    {msg.text}
                                </div>
                            </div>
                        ))}
                        {isTyping && (
                            <div className="flex flex-col items-start">
                                <div className="text-[10px] text-primary/40 mb-1 px-1">{contactInfo.name}</div>
                                <div className="px-3 py-2 bg-black border text-primary border-primary/20 rounded max-w-[85%] rounded-tl-none tabular-nums animate-pulse">
                                    <span className="animate-ping">.</span><span className="animate-ping animation-delay-200">.</span><span className="animate-ping animation-delay-400">.</span>
                                </div>
                            </div>
                        )}
                        <div ref={bottomRef} className="h-1 pb-4" />
                    </div>

                    <div className="border-t border-primary/20 bg-black p-3 flex items-center shadow-[0_-10px_20px_rgba(0,0,0,0.5)]">
                        <span className="text-primary pr-2">{'>'}</span>
                        <form onSubmit={handleSendMessage} className="flex-1 flex items-center gap-2">
                            <input
                                autoFocus
                                autoComplete="off"
                                className="flex-1 bg-transparent outline-none text-primary placeholder-primary/30 w-full"
                                value={inputValue}
                                onChange={(e) => setInputValue(e.target.value)}
                                placeholder="Transmit message..."
                            />
                            <button type="submit" disabled={!inputValue.trim() || isTyping} className="text-primary hover:text-primary/70 transition-colors disabled:opacity-50">
                                <Send className="w-4 h-4" />
                            </button>
                        </form>
                    </div>
                </CardContent>
            </Card>
        </div>
    );
}
