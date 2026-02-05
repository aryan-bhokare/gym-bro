'use client';

import { useState, useEffect } from 'react';
import { createClient } from '@/lib/supabase/client';
import { motion } from 'framer-motion';
import Button from '@/components/ui/Button';
import Card from '@/components/ui/Card';
import { User, Settings, LogOut, Save, BadgeCheck, AlertCircle } from 'lucide-react';

export default function ProfilePage() {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);
    const [updating, setUpdating] = useState(false);
    const [name, setName] = useState('');
    const [weightUnit, setWeightUnit] = useState('kg');
    const [message, setMessage] = useState(null);

    useEffect(() => {
        loadUser();
    }, []);

    async function loadUser() {
        const supabase = createClient();
        const { data: { user } } = await supabase.auth.getUser();

        if (user) {
            setUser(user);
            setName(user.user_metadata?.name || '');
            setWeightUnit(user.user_metadata?.weight_unit || 'kg');
        }
        setLoading(false);
    }

    async function handleUpdateProfile(e) {
        e.preventDefault();
        setUpdating(true);
        setMessage(null);

        const supabase = createClient();

        const { error } = await supabase.auth.updateUser({
            data: {
                name: name,
                weight_unit: weightUnit,
            }
        });

        if (error) {
            setMessage({ type: 'error', text: error.message });
        } else {
            setMessage({ type: 'success', text: 'Profile successfully updated.' });
        }
        setUpdating(false);
    }

    async function handleSignOut() {
        const supabase = createClient();
        await supabase.auth.signOut();
        window.location.href = '/login';
    }

    if (loading) {
        return (
            <main className="min-h-screen bg-background p-4 md:p-8 flex items-center justify-center">
                <div className="flex flex-col items-center gap-4">
                    <div className="w-16 h-16 border-4 border-cyber-primary border-t-transparent rounded-full animate-spin" />
                    <p className="text-cyber-primary font-mono text-sm animate-pulse">LOADING USER DATA...</p>
                </div>
            </main>
        );
    }

    return (
        <motion.main
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="min-h-screen bg-background p-4 md:p-8 pb-24 max-w-2xl mx-auto"
        >
            <header className="mb-8">
                <h1 className="text-3xl font-bold tracking-tighter uppercase italic mb-2">
                    Agent <span className="text-gradient">Profile</span>
                </h1>
                <p className="text-muted-foreground font-mono text-sm">Manage configuration and clearance</p>
            </header>

            {/* User Info Card */}
            <Card className="mb-8 overflow-visible relative">
                <div className="absolute -top-6 left-6">
                    <div className="w-20 h-20 rounded-2xl bg-cyber-dark border border-cyber-primary text-cyber-primary flex items-center justify-center text-3xl font-bold shadow-[0_0_15px_rgba(0,212,255,0.3)]">
                        {name?.charAt(0)?.toUpperCase() || user?.email?.charAt(0)?.toUpperCase() || <User />}
                    </div>
                </div>

                <div className="pt-10">
                    <div className="flex justify-between items-start mb-6">
                        <div>
                            <h3 className="text-xl font-bold uppercase">{name || 'Unknown Agent'}</h3>
                            <p className="text-muted-foreground font-mono text-sm">{user?.email}</p>
                        </div>
                        <div className="bg-cyber-primary/10 text-cyber-primary px-3 py-1 rounded border border-cyber-primary/30 text-xs font-bold uppercase tracking-wider flex items-center gap-2">
                            <BadgeCheck className="w-4 h-4" /> Active Status
                        </div>
                    </div>

                    <form onSubmit={handleUpdateProfile} className="space-y-6">
                        {message && (
                            <div className={`p-3 rounded border flex items-start gap-2 text-sm ${message.type === 'error'
                                    ? 'bg-cyber-danger/10 border-cyber-danger/30 text-cyber-danger'
                                    : 'bg-cyber-primary/10 border-cyber-primary/30 text-cyber-primary'
                                }`}>
                                <AlertCircle className="w-4 h-4 mt-0.5" />
                                <span>{message.text}</span>
                            </div>
                        )}

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <label className="text-xs text-muted-foreground uppercase tracking-wider font-mono ml-1">
                                    Codename
                                </label>
                                <input
                                    type="text"
                                    className="w-full bg-cyber-black border border-cyber-slate rounded p-2 text-sm focus:outline-none focus:border-cyber-primary transition-all font-mono"
                                    value={name}
                                    onChange={(e) => setName(e.target.value)}
                                />
                            </div>

                            <div className="space-y-2">
                                <label className="text-xs text-muted-foreground uppercase tracking-wider font-mono ml-1">
                                    Unit System
                                </label>
                                <select
                                    className="w-full bg-cyber-black border border-cyber-slate rounded p-2 text-sm focus:outline-none focus:border-cyber-primary transition-all font-mono"
                                    value={weightUnit}
                                    onChange={(e) => setWeightUnit(e.target.value)}
                                >
                                    <option value="kg">Metric (kg)</option>
                                    <option value="lbs">Imperial (lbs)</option>
                                </select>
                            </div>
                        </div>

                        <Button
                            variant="primary"
                            type="submit"
                            disabled={updating}
                            className="w-full md:w-auto"
                        >
                            {updating ? (
                                <span className="animate-pulse">UPDATING...</span>
                            ) : (
                                <>
                                    <Save className="w-4 h-4 mr-2" /> SAVE CONFIGURATION
                                </>
                            )}
                        </Button>
                    </form>
                </div>
            </Card>

            {/* Sign Out */}
            <Card className="border-cyber-danger/30">
                <div className="flex items-center gap-2 mb-4 text-cyber-danger">
                    <Settings className="w-5 h-5" />
                    <h3 className="font-bold uppercase">System Operations</h3>
                </div>
                <div className="flex flex-col md:flex-row justify-between items-center gap-4">
                    <p className="text-sm text-muted-foreground">Terminate current session and secure connection.</p>
                    <Button
                        variant="ghost"
                        className="text-cyber-danger hover:text-cyber-danger hover:bg-cyber-danger/10 w-full md:w-auto border border-cyber-danger/30"
                        onClick={handleSignOut}
                    >
                        <LogOut className="w-4 h-4 mr-2" /> TERMINATE SESSION
                    </Button>
                </div>
            </Card>
        </motion.main>
    );
}
