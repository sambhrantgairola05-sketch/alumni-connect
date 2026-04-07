import { useEffect, useState, useRef } from 'react';
import { messagesApi, type Conversation, type Message } from '@/lib/api';
import { useAuth } from '@/contexts/AuthContext';
import Navbar from '@/components/Navbar';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '@/components/ui/alert-dialog';
import { Send, MessageSquare, Loader2, ArrowLeft, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import { formatDistanceToNow } from 'date-fns';
import { cn } from '@/lib/utils';

export default function Messaging() {
  const { user } = useAuth();
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [text, setText] = useState('');
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<string | null>(null);
  const bottomRef = useRef<HTMLDivElement>(null);

  const fetchConversations = async () => {
    try {
      const data = await messagesApi.getConversations();
      setConversations(data);
    } catch (err: any) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchConversations(); }, []);

  useEffect(() => {
    if (!activeId) return;
    const fetch = async () => {
      const msgs = await messagesApi.getThread(activeId);
      setMessages(msgs);
    };
    fetch();
    const interval = setInterval(fetch, 5000);
    return () => clearInterval(interval);
  }, [activeId]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!text.trim() || !activeId) return;
    setSending(true);
    try {
      const msg = await messagesApi.send(activeId, text.trim());
      setMessages(prev => [...prev, msg]);
      setText('');
      fetchConversations();
    } catch (err: any) {
      toast.error(err.message);
    } finally {
      setSending(false);
    }
  };

  const handleDeleteMessage = async () => {
    if (!deleteTarget) return;
    try {
      await messagesApi.delete(deleteTarget);
      setMessages(prev => prev.filter(m => m._id !== deleteTarget));
      toast.success('Message deleted.');
    } catch (err: any) {
      toast.error(err.message);
    } finally {
      setDeleteTarget(null);
    }
  };

  const activeConv = conversations.find(c => c.userId === activeId);

  return (
    <div className="flex min-h-screen flex-col bg-background">
      <Navbar />
      <div className="container mx-auto flex flex-1 px-4 py-6 gap-4" style={{ height: 'calc(100vh - 4rem)' }}>

        {/* Sidebar */}
        <Card className={cn('flex w-full flex-col overflow-hidden md:w-80 md:shrink-0', activeId ? 'hidden md:flex' : 'flex')}>
          <div className="border-b p-4">
            <h2 className="font-heading font-semibold">Messages</h2>
            <p className="text-xs text-muted-foreground">{conversations.length} conversations</p>
          </div>
          <div className="flex-1 overflow-y-auto">
            {loading ? (
              <div className="flex justify-center py-10"><Loader2 className="h-6 w-6 animate-spin text-muted-foreground" /></div>
            ) : conversations.length === 0 ? (
              <div className="py-10 text-center text-sm text-muted-foreground px-4">
                <MessageSquare className="mx-auto mb-3 h-8 w-8 opacity-30" />
                No messages yet. Connect with alumni to start chatting!
              </div>
            ) : conversations.map(conv => (
              <button
                key={conv.userId}
                className={cn(
                  'w-full flex items-center gap-3 border-b px-4 py-3 text-left hover:bg-muted/50 transition-colors',
                  activeId === conv.userId && 'bg-muted'
                )}
                onClick={() => setActiveId(conv.userId)}
              >
                <Avatar className="h-10 w-10 shrink-0">
                  <AvatarImage src={conv.avatarUrl} />
                  <AvatarFallback>{conv.fullName?.charAt(0)}</AvatarFallback>
                </Avatar>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-1">
                    <p className="text-sm font-medium truncate">{conv.fullName}</p>
                    {conv.unread > 0 && <Badge className="h-5 w-5 rounded-full p-0 flex items-center justify-center text-xs">{conv.unread}</Badge>}
                  </div>
                  <p className="text-xs text-muted-foreground truncate">{conv.lastMessage?.content}</p>
                </div>
              </button>
            ))}
          </div>
        </Card>

        {/* Thread */}
        <Card className={cn('flex flex-1 flex-col overflow-hidden', !activeId ? 'hidden md:flex' : 'flex')}>
          {!activeId ? (
            <div className="flex flex-1 items-center justify-center text-center text-muted-foreground">
              <div>
                <MessageSquare className="mx-auto mb-3 h-12 w-12 opacity-20" />
                <p>Select a conversation to start messaging</p>
              </div>
            </div>
          ) : (
            <>
              {/* Thread Header */}
              <div className="flex items-center gap-3 border-b p-4">
                <Button variant="ghost" size="icon" className="md:hidden" onClick={() => setActiveId(null)}>
                  <ArrowLeft className="h-4 w-4" />
                </Button>
                <Avatar className="h-9 w-9">
                  <AvatarImage src={activeConv?.avatarUrl} />
                  <AvatarFallback>{activeConv?.fullName?.charAt(0)}</AvatarFallback>
                </Avatar>
                <div>
                  <p className="font-medium text-sm">{activeConv?.fullName}</p>
                  {activeConv?.jobTitle && <p className="text-xs text-muted-foreground">{activeConv.jobTitle}</p>}
                </div>
              </div>

              {/* Messages */}
              <div className="flex-1 overflow-y-auto space-y-3 p-4">
                {messages.map(msg => {
                  const isMine = msg.sender === user?.id;
                  return (
                    <div key={msg._id} className={cn('flex items-end gap-1', isMine ? 'justify-end' : 'justify-start')}>
                      {isMine && (
                        <button
                          className="opacity-0 hover:opacity-100 group-hover:opacity-100 text-muted-foreground hover:text-destructive transition-opacity p-1 shrink-0"
                          onClick={() => setDeleteTarget(msg._id)}
                          style={{ opacity: undefined }}
                          title="Delete message"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      )}
                      <div
                        className={cn(
                          'group relative max-w-[75%] rounded-2xl px-4 py-2.5 text-sm',
                          isMine ? 'bg-primary text-primary-foreground rounded-br-sm' : 'bg-muted rounded-bl-sm'
                        )}
                        onMouseEnter={e => {
                          const btn = e.currentTarget.previousElementSibling as HTMLButtonElement;
                          if (btn) btn.style.opacity = '1';
                        }}
                        onMouseLeave={e => {
                          const btn = e.currentTarget.previousElementSibling as HTMLButtonElement;
                          if (btn) btn.style.opacity = '0';
                        }}
                      >
                        <p>{msg.content}</p>
                        <p className={cn('mt-1 text-xs opacity-60', isMine ? 'text-right' : '')}>
                          {formatDistanceToNow(new Date(msg.createdAt), { addSuffix: true })}
                        </p>
                      </div>
                    </div>
                  );
                })}
                <div ref={bottomRef} />
              </div>

              {/* Send Input */}
              <form onSubmit={handleSend} className="flex gap-2 border-t p-4">
                <Input
                  value={text}
                  onChange={e => setText(e.target.value)}
                  placeholder="Type a message..."
                  className="flex-1"
                  autoComplete="off"
                />
                <Button type="submit" size="icon" disabled={sending || !text.trim()}>
                  {sending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
                </Button>
              </form>
            </>
          )}
        </Card>
      </div>

      {/* Delete Confirm Dialog */}
      <AlertDialog open={!!deleteTarget} onOpenChange={open => !open && setDeleteTarget(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Message?</AlertDialogTitle>
            <AlertDialogDescription>This will permanently delete this message.</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleDeleteMessage} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">Delete</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
