'use client';

import { useState } from 'react';
import { createClient } from '@/lib/supabase/client';
import { motion } from 'framer-motion';
import Button from '@/components/ui/Button';
import Card from '@/components/ui/Card';
import { Dumbbell, ArrowRight, AlertCircle, Mail, Lock, User, CheckCircle } from 'lucide-react';

export default function SignupPage() {
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [error, setError] = useState(null);
    const [loading, setLoading] = useState(false);
    const [success, setSuccess] = useState(false);

    async function handleSignup(e) {
        e.preventDefault();
        setError(null);

        if (password !== confirmPassword) {
            setError('Passwords do not match');
            return;
        }

        if (password.length < 6) {
            setError('Password must be at least 6 characters');
            return;
        }

        setLoading(true);

        const supabase = createClient();

        const { error } = await supabase.auth.signUp({
            email,
            password,
            options: {
                data: {
                    name: name,
                },
            },
        });

        if (error) {
            setError(error.message);
            setLoading(false);
        } else {
            setSuccess(true);
            setLoading(false);
        }
    }

    if (success) {
        return (
            <main className="min-h-screen flex items-center justify-center p-4 bg-background relative overflow-hidden">
                <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none">
                    <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-cyber-primary/10 rounded-full blur-3xl animate-pulse" />
                </div>

                <motion.div
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="w-full max-w-md relative z-10"
                >
                    <Card className="text-center border-cyber-primary p-8 shadow-neon-blue">
                        <div className="mx-auto w-16 h-16 bg-cyber-primary/20 rounded-full flex items-center justify-center text-cyber-primary mb-4 animate-bounce">
                            <CheckCircle className="w-8 h-8" />
                        </div>
                        <h2 className="text-2xl font-bold uppercase mb-2">Registration Initialized</h2>
                        <p className="text-muted-foreground mb-6 font-mono text-sm">
                            A verification link has been transmitted to your email. Confirm identity to access the system.
                        </p>
                        <Button
                            variant="primary"
                            className="w-full"
                            onClick={() => window.location.href = '/login'}
                        >
                            RETURN TO LOGIN
                        </Button>
                    </Card>
                </motion.div>
            </main>
        );
    }

    return (
        <main className="min-h-screen flex items-center justify-center p-4 bg-background relative overflow-hidden">
            {/* Background Ambience */}
            <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none">
                <div className="absolute top-1/4 left-1/4 w-64 h-64 bg-cyber-primary/10 rounded-full blur-3xl animate-pulse" />
                <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-cyber-secondary/10 rounded-full blur-3xl animate-pulse delay-1000" />
            </div>

            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5 }}
                className="w-full max-w-md relative z-10"
            >
                <div className="text-center mb-8">
                    <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-cyber-dark border border-cyber-primary/30 text-cyber-primary mb-4 shadow-[0_0_20px_rgba(0,212,255,0.3)]">
                        <Dumbbell className="w-8 h-8" />
                    </div>
                    <h1 className="text-3xl font-bold tracking-tighter uppercase italic mb-2">
                        <span className="text-gradient">GymTrack</span> Pro
                    </h1>
                    <p className="text-muted-foreground font-mono text-sm">New Agent Registration</p>
                </div>

                <Card className="border-cyber-primary/50 shadow-neon-blue">
                    <form onSubmit={handleSignup} className="space-y-4">
                        {error && (
                            <motion.div
                                initial={{ opacity: 0, height: 0 }}
                                animate={{ opacity: 1, height: 'auto' }}
                                className="bg-cyber-danger/10 border border-cyber-danger/30 text-cyber-danger p-3 rounded flex items-start gap-2 text-sm"
                            >
                                <AlertCircle className="w-4 h-4 mt-0.5" />
                                <span>{error}</span>
                            </motion.div>
                        )}

                        <div className="space-y-1">
                            <label className="text-xs text-muted-foreground uppercase tracking-wider font-mono ml-1">
                                Agent Name
                            </label>
                            <div className="relative">
                                <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                                <input
                                    type="text"
                                    className="w-full bg-cyber-black border border-cyber-slate rounded p-2 pl-9 text-sm focus:outline-none focus:border-cyber-primary focus:shadow-[0_0_10px_rgba(0,212,255,0.2)] transition-all font-mono placeholder:text-muted-foreground/50"
                                    placeholder="Your Name"
                                    value={name}
                                    onChange={(e) => setName(e.target.value)}
                                    required
                                />
                            </div>
                        </div>

                        <div className="space-y-1">
                            <label className="text-xs text-muted-foreground uppercase tracking-wider font-mono ml-1">
                                Email Address
                            </label>
                            <div className="relative">
                                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                                <input
                                    type="email"
                                    className="w-full bg-cyber-black border border-cyber-slate rounded p-2 pl-9 text-sm focus:outline-none focus:border-cyber-primary focus:shadow-[0_0_10px_rgba(0,212,255,0.2)] transition-all font-mono placeholder:text-muted-foreground/50"
                                    placeholder="agent@example.com"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    required
                                />
                            </div>
                        </div>

                        <div className="space-y-1">
                            <label className="text-xs text-muted-foreground uppercase tracking-wider font-mono ml-1">
                                Password
                            </label>
                            <div className="relative">
                                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                                <input
                                    type="password"
                                    className="w-full bg-cyber-black border border-cyber-slate rounded p-2 pl-9 text-sm focus:outline-none focus:border-cyber-primary focus:shadow-[0_0_10px_rgba(0,212,255,0.2)] transition-all font-mono placeholder:text-muted-foreground/50"
                                    placeholder="••••••••"
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    required
                                />
                            </div>
                        </div>

                        <div className="space-y-1">
                            <label className="text-xs text-muted-foreground uppercase tracking-wider font-mono ml-1">
                                Confirm Password
                            </label>
                            <div className="relative">
                                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                                <input
                                    type="password"
                                    className="w-full bg-cyber-black border border-cyber-slate rounded p-2 pl-9 text-sm focus:outline-none focus:border-cyber-primary focus:shadow-[0_0_10px_rgba(0,212,255,0.2)] transition-all font-mono placeholder:text-muted-foreground/50"
                                    placeholder="••••••••"
                                    value={confirmPassword}
                                    onChange={(e) => setConfirmPassword(e.target.value)}
                                    required
                                />
                            </div>
                        </div>

                        <Button
                            variant="primary"
                            size="lg"
                            className="w-full mt-4"
                            disabled={loading}
                        >
                            {loading ? (
                                <span className="animate-pulse">PROCESSING...</span>
                            ) : (
                                <>
                                    CREATE ACCOUNT <ArrowRight className="w-4 h-4 ml-2" />
                                </>
                            )}
                        </Button>
                    </form>

                    <div className="mt-8 text-center text-sm">
                        <p className="text-muted-foreground mb-4">Already authenticated?</p>
                        <a href="/login" className="text-cyber-primary hover:text-cyber-secondary font-bold uppercase tracking-wide text-xs transition-colors flex items-center justify-center gap-1">
                            System Login <ArrowRight className="w-3 h-3" />
                        </a>
                    </div>
                </Card>
            </motion.div>
        </main>
    );
}
