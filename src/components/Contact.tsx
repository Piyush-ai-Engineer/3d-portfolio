import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { portfolioData } from '../data/portfolio';
import { Magnetic } from './Magnetic';
import { Mail, Phone, MapPin, Send, Copy, Check, Sparkles, MessageSquare } from 'lucide-react';
import { LinkedInIcon, GitHubIcon } from './SocialIcons';
import confetti from 'canvas-confetti';

export const Contact: React.FC = () => {
  const [copiedEmail, setCopiedEmail] = useState(false);
  const [copiedPhone, setCopiedPhone] = useState(false);
  const [formState, setFormState] = useState({
    name: '',
    email: '',
    phone: '',
    message: '',
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const handleCopyEmail = () => {
    navigator.clipboard.writeText(portfolioData.socialLinks.email);
    setCopiedEmail(true);
    setTimeout(() => setCopiedEmail(false), 2500);
  };

  const handleCopyPhone = () => {
    navigator.clipboard.writeText(portfolioData.socialLinks.phone);
    setCopiedPhone(true);
    setTimeout(() => setCopiedPhone(false), 2500);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formState.name || !formState.email || !formState.message) return;

    setIsSubmitting(true);

    // Simulate sending message
    setTimeout(() => {
      setIsSubmitting(false);
      setSubmitted(true);

      // Trigger celebration confetti
      try {
        confetti({
          particleCount: 90,
          spread: 70,
          origin: { y: 0.7 },
          colors: ['#B600A8', '#7621B0', '#38bdf8', '#ffffff'],
        });
      } catch (err) {
        // Safe fallback
      }

      setFormState({ name: '', email: '', phone: '', message: '' });
      setTimeout(() => setSubmitted(false), 5000);
    }, 1000);
  };

  return (
    <section
      id="contact"
      className="relative z-10 w-full py-24 sm:py-32 md:py-36 bg-[#0C0C0C]/70 dark:bg-[#0C0C0C]/70 light:bg-[#FAFAFA]/75 text-[#D7E2EA] dark:text-[#D7E2EA] light:text-slate-900 overflow-hidden border-t border-white/5 dark:border-white/5 light:border-slate-200 transition-colors duration-500 backdrop-blur-sm"
    >
      {/* Background Glowing Orb */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[350px] sm:w-[600px] h-[350px] sm:h-[500px] bg-gradient-to-tr from-[#7621B0]/20 via-[#B600A8]/15 to-[#38bdf8]/10 blur-[120px] pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 md:px-8 lg:px-12 relative z-10">
        {/* Top Tag */}
        <div className="flex items-center space-x-2.5 mb-3 sm:mb-4">
          <Sparkles className="w-4 h-4 text-[#B600A8]" />
          <span className="text-xs sm:text-sm font-bold uppercase tracking-widest text-[#B600A8] dark:text-[#38bdf8]">
            GET IN TOUCH
          </span>
        </div>

        {/* Huge Cinematic CTA Heading */}
        <div className="mb-12 sm:mb-20">
          <h2 className="text-4xl sm:text-6xl md:text-8xl lg:text-9xl font-black uppercase tracking-tightest leading-none hero-gradient-text select-none">
            LET'S CREATE<br />
            SOMETHING<br />
            GREAT.
          </h2>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-16 items-start">
          {/* Left Column: Direct Links & Info (5 Cols) */}
          <div className="lg:col-span-5 space-y-6 sm:space-y-8">
            <p className="text-sm sm:text-base md:text-lg text-[#BBCCD7] dark:text-[#BBCCD7] light:text-slate-700 leading-relaxed">
              Based in <strong>Varanasi, India</strong>. Have an upcoming project, creative inquiry, or looking to collaborate on high-end web applications? Reach out directly.
            </p>

            {/* Direct Contact Cards */}
            <div className="space-y-3.5 sm:space-y-4">
              {/* Email Card with 1-Click Copy */}
              <div className="p-4 sm:p-5 rounded-2xl bg-white/[0.04] dark:bg-white/[0.04] light:bg-slate-200/70 border border-white/10 dark:border-white/10 light:border-slate-300 flex items-center justify-between group transition-all duration-300 hover:border-[#B600A8]">
                <div className="flex items-center space-x-3.5 sm:space-x-4 min-w-0">
                  <div className="w-10 h-10 rounded-xl bg-[#B600A8]/20 flex items-center justify-center text-[#B600A8] shrink-0">
                    <Mail className="w-5 h-5" />
                  </div>
                  <div className="truncate">
                    <span className="text-[10px] uppercase tracking-widest text-[#BBCCD7]/60 block">
                      Direct Email
                    </span>
                    <a
                      href={`mailto:${portfolioData.socialLinks.email}`}
                      className="text-xs sm:text-sm md:text-base font-semibold text-white dark:text-white light:text-slate-900 hover:text-[#38bdf8] transition-colors truncate block"
                    >
                      {portfolioData.socialLinks.email}
                    </a>
                  </div>
                </div>

                <button
                  onClick={handleCopyEmail}
                  aria-label="Copy email address"
                  className="p-2 sm:p-2.5 rounded-lg bg-white/5 hover:bg-white/15 text-[#D7E2EA] light:text-slate-700 transition-colors shrink-0 ml-2"
                >
                  {copiedEmail ? (
                    <Check className="w-4 h-4 text-emerald-400" />
                  ) : (
                    <Copy className="w-4 h-4" />
                  )}
                </button>
              </div>

              {/* Phone / WhatsApp Card */}
              <div className="p-4 sm:p-5 rounded-2xl bg-white/[0.04] dark:bg-white/[0.04] light:bg-slate-200/70 border border-white/10 dark:border-white/10 light:border-slate-300 flex items-center justify-between group transition-all duration-300 hover:border-emerald-500">
                <div className="flex items-center space-x-3.5 sm:space-x-4 min-w-0">
                  <div className="w-10 h-10 rounded-xl bg-emerald-500/20 flex items-center justify-center text-emerald-400 shrink-0">
                    <Phone className="w-5 h-5" />
                  </div>
                  <div className="truncate">
                    <span className="text-[10px] uppercase tracking-widest text-[#BBCCD7]/60 block">
                      Phone / WhatsApp
                    </span>
                    <a
                      href={`tel:${portfolioData.socialLinks.phone}`}
                      className="text-xs sm:text-sm md:text-base font-semibold text-white dark:text-white light:text-slate-900 hover:text-emerald-400 transition-colors truncate block"
                    >
                      {portfolioData.socialLinks.phone}
                    </a>
                  </div>
                </div>

                <div className="flex items-center space-x-1 shrink-0 ml-2">
                  <button
                    onClick={handleCopyPhone}
                    aria-label="Copy phone number"
                    className="p-2 sm:p-2.5 rounded-lg bg-white/5 hover:bg-white/15 text-[#D7E2EA] light:text-slate-700 transition-colors"
                  >
                    {copiedPhone ? (
                      <Check className="w-4 h-4 text-emerald-400" />
                    ) : (
                      <Copy className="w-4 h-4" />
                    )}
                  </button>
                </div>
              </div>

              {/* Location Card */}
              <div className="p-4 sm:p-5 rounded-2xl bg-white/[0.04] dark:bg-white/[0.04] light:bg-slate-200/70 border border-white/10 dark:border-white/10 light:border-slate-300 flex items-center space-x-3.5 sm:space-x-4">
                <div className="w-10 h-10 rounded-xl bg-[#38bdf8]/20 flex items-center justify-center text-[#38bdf8] shrink-0">
                  <MapPin className="w-5 h-5" />
                </div>
                <div>
                  <span className="text-[10px] uppercase tracking-widest text-[#BBCCD7]/60 block">
                    Location
                  </span>
                  <span className="text-xs sm:text-sm md:text-base font-semibold text-white dark:text-white light:text-slate-900">
                    {portfolioData.personal.location}
                  </span>
                </div>
              </div>

              {/* LinkedIn Profile Card */}
              <a
                href={portfolioData.socialLinks.linkedin}
                target="_blank"
                rel="noopener noreferrer"
                className="p-4 sm:p-5 rounded-2xl bg-white/[0.04] dark:bg-white/[0.04] light:bg-slate-200/70 border border-white/10 dark:border-white/10 light:border-slate-300 flex items-center justify-between group transition-all duration-300 hover:border-[#0077B5] hover:scale-[1.01]"
              >
                <div className="flex items-center space-x-3.5 sm:space-x-4 min-w-0">
                  <div className="w-10 h-10 rounded-xl bg-[#0077B5]/20 flex items-center justify-center text-[#0077B5] shrink-0">
                    <LinkedInIcon className="w-5 h-5" />
                  </div>
                  <div className="truncate">
                    <span className="text-[10px] uppercase tracking-widest text-[#BBCCD7]/60 block">
                      LinkedIn Profile
                    </span>
                    <span className="text-xs sm:text-sm md:text-base font-semibold text-white dark:text-white light:text-slate-900 group-hover:text-[#0077B5] transition-colors truncate block">
                      linkedin.com/in/piyush-anj
                    </span>
                  </div>
                </div>
                <span className="text-xs font-bold uppercase tracking-wider text-[#0077B5] group-hover:translate-x-1 transition-transform ml-2 shrink-0">
                  Visit →
                </span>
              </a>

              {/* GitHub Card */}
              {portfolioData.socialLinks.github && (
                <a
                  href={portfolioData.socialLinks.github}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="p-4 sm:p-5 rounded-2xl bg-white/[0.04] dark:bg-white/[0.04] light:bg-slate-200/70 border border-white/10 dark:border-white/10 light:border-slate-300 flex items-center justify-between group transition-all duration-300 hover:border-purple-500 hover:scale-[1.01]"
                >
                  <div className="flex items-center space-x-3.5 sm:space-x-4 min-w-0">
                    <div className="w-10 h-10 rounded-xl bg-purple-500/20 flex items-center justify-center text-purple-400 shrink-0">
                      <GitHubIcon className="w-5 h-5" />
                    </div>
                    <div className="truncate">
                      <span className="text-[10px] uppercase tracking-widest text-[#BBCCD7]/60 block">
                        GitHub Profile
                      </span>
                      <span className="text-xs sm:text-sm md:text-base font-semibold text-white dark:text-white light:text-slate-900 group-hover:text-purple-400 transition-colors truncate block">
                        github.com/piyush-anj
                      </span>
                    </div>
                  </div>
                  <span className="text-xs font-bold uppercase tracking-wider text-purple-400 group-hover:translate-x-1 transition-transform ml-2 shrink-0">
                    Visit →
                  </span>
                </a>
              )}
            </div>
          </div>

          {/* Right Column: Interactive Contact Form (7 Cols) */}
          <div className="lg:col-span-7">
            <div className="p-6 sm:p-8 md:p-10 rounded-3xl bg-white/[0.03] dark:bg-white/[0.03] light:bg-white border border-white/10 dark:border-white/10 light:border-slate-300 backdrop-blur-xl shadow-2xl">
              <div className="flex items-center space-x-3 mb-6">
                <MessageSquare className="w-5 h-5 text-[#B600A8]" />
                <h3 className="text-lg sm:text-xl font-bold uppercase tracking-tight text-white dark:text-white light:text-slate-900">
                  Send a Direct Message
                </h3>
              </div>

              {submitted ? (
                <motion.div
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="py-12 text-center space-y-4"
                >
                  <div className="w-16 h-16 rounded-full bg-emerald-500/20 border border-emerald-500/40 text-emerald-400 flex items-center justify-center mx-auto">
                    <Check className="w-8 h-8" />
                  </div>
                  <h4 className="text-2xl font-bold text-white dark:text-white light:text-slate-900 uppercase tracking-tight">
                    Message Sent Successfully!
                  </h4>
                  <p className="text-sm text-[#BBCCD7] dark:text-[#BBCCD7] light:text-slate-600 max-w-sm mx-auto">
                    Thank you for reaching out, Piyush will review your note and get back to you promptly.
                  </p>
                </motion.div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-4 sm:space-y-6">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6">
                    <div className="space-y-1.5 sm:space-y-2">
                      <label className="block text-xs font-bold uppercase tracking-widest text-[#BBCCD7]/70 dark:text-[#BBCCD7]/70 light:text-slate-700">
                        Your Name *
                      </label>
                      <input
                        type="text"
                        required
                        value={formState.name}
                        onChange={(e) => setFormState({ ...formState, name: e.target.value })}
                        placeholder="Alex Morgan"
                        className="w-full px-4 py-3 sm:py-3.5 rounded-xl bg-white/5 dark:bg-white/5 light:bg-slate-50 border border-white/10 dark:border-white/10 light:border-slate-300 text-white dark:text-white light:text-slate-900 placeholder:text-slate-500 focus:outline-none focus:border-[#B600A8] focus:ring-1 focus:ring-[#B600A8] transition-colors text-base sm:text-sm"
                      />
                    </div>

                    <div className="space-y-1.5 sm:space-y-2">
                      <label className="block text-xs font-bold uppercase tracking-widest text-[#BBCCD7]/70 dark:text-[#BBCCD7]/70 light:text-slate-700">
                        Your Email *
                      </label>
                      <input
                        type="email"
                        required
                        value={formState.email}
                        onChange={(e) => setFormState({ ...formState, email: e.target.value })}
                        placeholder="alex@example.com"
                        className="w-full px-4 py-3 sm:py-3.5 rounded-xl bg-white/5 dark:bg-white/5 light:bg-slate-50 border border-white/10 dark:border-white/10 light:border-slate-300 text-white dark:text-white light:text-slate-900 placeholder:text-slate-500 focus:outline-none focus:border-[#B600A8] focus:ring-1 focus:ring-[#B600A8] transition-colors text-base sm:text-sm"
                      />
                    </div>
                  </div>

                  <div className="space-y-1.5 sm:space-y-2">
                    <label className="block text-xs font-bold uppercase tracking-widest text-[#BBCCD7]/70 dark:text-[#BBCCD7]/70 light:text-slate-700">
                      Message / Project Scope *
                    </label>
                    <textarea
                      required
                      rows={4}
                      value={formState.message}
                      onChange={(e) => setFormState({ ...formState, message: e.target.value })}
                      placeholder="Tell me about your project, timeline, and goals..."
                      className="w-full px-4 py-3 sm:py-3.5 rounded-xl bg-white/5 dark:bg-white/5 light:bg-slate-50 border border-white/10 dark:border-white/10 light:border-slate-300 text-white dark:text-white light:text-slate-900 placeholder:text-slate-500 focus:outline-none focus:border-[#B600A8] focus:ring-1 focus:ring-[#B600A8] transition-colors text-base sm:text-sm resize-none"
                    />
                  </div>

                  <Magnetic strength={0.25} className="w-full">
                    <button
                      type="submit"
                      disabled={isSubmitting}
                      className="w-full py-3.5 sm:py-4 rounded-xl font-bold uppercase tracking-widest text-white cta-gradient-btn hover:opacity-90 transition-all duration-300 shadow-[0_0_25px_rgba(182,0,168,0.4)] flex items-center justify-center space-x-2 text-xs sm:text-sm disabled:opacity-50"
                    >
                      {isSubmitting ? (
                        <span>TRANSMITTING...</span>
                      ) : (
                        <>
                          <span>SEND MESSAGE</span>
                          <Send className="w-4 h-4" />
                        </>
                      )}
                    </button>
                  </Magnetic>
                </form>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
