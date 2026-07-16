import React, { useState } from 'react'
import { Link, useLocation } from '@tanstack/react-router'
import { useAuth } from '@/features/auth/context/AuthContext'
import { useLanguage } from '@/contexts/LanguageContext'
import {
  Ticket,
  Calendar,
  User as UserIcon,
  LogOut,
  ShieldCheck,
  Menu,
  X,
  CheckSquare,
  LogIn,
  UserPlus,
  Users,
  Clock,
  BarChart3,
} from 'lucide-react'

export const Header: React.FC = () => {
  const { isAuthenticated, user, logout } = useAuth()
  const { language, setLanguage, t } = useLanguage()
  const location = useLocation()
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)

  const handleLogout = async () => {
    await logout()
    window.location.href = import.meta.env.VITE_LANDING_URL || 'http://localhost:5000'
  }

  const isStaff = ['ADMIN', 'ORGANIZER', 'SUPPORT', 'CREDENCIADOR'].includes(user?.role || '')

  const isAdminContext = location.pathname.startsWith('/admin') || location.pathname === '/checkin'

  let navLinks: { to: string; label: string; icon: React.ComponentType<any> }[] = []

  if (isAuthenticated) {
    if (isStaff && isAdminContext) {
      navLinks = [
        { to: '/checkin', label: t('sidebar.checkinReader'), icon: CheckSquare },
        { to: '/admin/events', label: t('sidebar.events'), icon: Calendar },
        { to: '/admin/activities', label: t('sidebar.manageActivities'), icon: CheckSquare },
        { to: '/admin/tickets', label: t('sidebar.manageTickets'), icon: Ticket },
        { to: '/admin/users', label: t('sidebar.manageUsers'), icon: Users },
        { to: '/admin/checkins', label: t('sidebar.checkins'), icon: Clock },
        { to: '/admin/metrics', label: language === 'en-US' ? 'Metrics' : 'Métricas', icon: BarChart3 },
        { to: '/tickets', label: t('sidebar.participantArea'), icon: UserIcon },
      ]
    } else {
      navLinks = [
        { to: '/tickets', label: t('tickets.title'), icon: Ticket },
        { to: '/events', label: t('sidebar.events'), icon: Calendar },
        { to: '/activities', label: t('sidebar.activities'), icon: Calendar },
        { to: '/profile', label: t('sidebar.profile'), icon: UserIcon },
      ]
      if (isStaff) {
        navLinks.push({ to: '/checkin', label: t('sidebar.adminPanel'), icon: ShieldCheck })
      }
    }
  } else {
    navLinks = [
      { to: '/login', label: t('login.loginButton'), icon: LogIn },
      { to: '/register', label: t('register.registerButton'), icon: UserPlus },
    ]
  }

  const getRoleBadgeColor = (role?: string) => {
    switch (role) {
      case 'ADMIN':
        return 'bg-primary/10 text-primary border-primary/25'
      case 'ORGANIZER':
        return 'bg-purple-100 text-purple-700 border-purple-200'
      case 'PALESTRANTE':
        return 'bg-amber-100 text-amber-700 border-amber-200'
      case 'SUPPORT':
        return 'bg-blue-100 text-blue-700 border-blue-200'
      case 'CREDENCIADOR':
        return 'bg-green-100 text-green-700 border-green-200'
      default:
        return 'bg-muted text-muted-foreground border-border'
    }
  }

  const renderLanguageSwitcher = () => (
    <div className="flex items-center border border-border rounded-xl p-0.5 bg-background">
      <button
        onClick={() => setLanguage('pt-BR')}
        className={`px-2 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer ${
          language === 'pt-BR'
            ? 'bg-primary text-primary-foreground shadow-sm'
            : 'text-muted-foreground hover:text-foreground'
        }`}
      >
        PT
      </button>
      <button
        onClick={() => setLanguage('en-US')}
        className={`px-2 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer ${
          language === 'en-US'
            ? 'bg-primary text-primary-foreground shadow-sm'
            : 'text-muted-foreground hover:text-foreground'
        }`}
      >
        EN
      </button>
    </div>
  )

  return (
    <header className="sticky top-0 z-50 w-full bg-card/90 backdrop-blur-xl border-b border-border">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        <div className="flex items-center gap-8">
          {/* Logo */}
          <a
            href={import.meta.env.VITE_LANDING_URL || 'http://localhost:5000'}
            className="flex items-center gap-2"
          >
            <img src="/images/logo.webp" alt="Debian Day João Pessoa 2026" className="h-10 md:h-12 w-auto object-contain" />
          </a>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center gap-1">
            {navLinks.map((link) => {
              const Icon = link.icon
              return (
                <Link
                  key={link.to}
                  to={link.to}
                  activeProps={{ className: 'bg-primary/10 text-primary border-primary/20' }}
                  inactiveProps={{ className: 'text-muted-foreground hover:text-primary hover:bg-primary/5' }}
                  className="flex items-center gap-2 px-3 py-2 rounded-xl text-sm font-medium border border-transparent transition-all duration-200"
                >
                  <Icon className="w-4 h-4" />
                  {link.label}
                </Link>
              )
            })}
          </nav>
        </div>

        <div className="hidden md:flex items-center gap-3">
          {renderLanguageSwitcher()}

          {isAuthenticated ? (
            <div className="flex items-center gap-4">
              <div className="text-right">
                <p className="text-sm font-semibold text-foreground">{user?.name}</p>
                <span className={`inline-block text-[10px] font-bold tracking-wider uppercase px-2 py-0.5 rounded-full border ${getRoleBadgeColor(user?.role)}`}>
                  {user?.role}
                </span>
              </div>

              <button
                onClick={handleLogout}
                className="flex items-center justify-center p-2.5 rounded-xl border border-border bg-card hover:bg-primary/10 hover:border-primary/20 hover:text-primary text-muted-foreground transition cursor-pointer"
                title={t('sidebar.logout')}
              >
                <LogOut className="w-5 h-5" />
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <Link
                to="/login"
                className="flex items-center gap-1.5 px-4 py-2 text-sm font-medium text-muted-foreground hover:text-primary transition"
              >
                <LogIn className="w-4 h-4" />
                {t('login.loginButton')}
              </Link>
              <Link
                to="/register"
                className="flex items-center gap-1.5 px-4 py-2 bg-primary hover:bg-primary/95 text-primary-foreground text-sm font-medium rounded-xl transition shadow-lg shadow-primary/20"
              >
                <UserPlus className="w-4 h-4" />
                {t('register.registerButton')}
              </Link>
            </div>
          )}
        </div>

        <div className="flex items-center md:hidden gap-3">
          {renderLanguageSwitcher()}

          {isAuthenticated && (
            <span className={`inline-block text-[9px] font-bold tracking-wider uppercase px-2 py-0.5 rounded-full border ${getRoleBadgeColor(user?.role)}`}>
              {user?.role}
            </span>
          )}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="p-2 rounded-xl border border-border text-muted-foreground hover:bg-muted"
          >
            {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {mobileMenuOpen && (
        <div className="md:hidden border-t border-border bg-card/95 backdrop-blur-2xl py-4 px-4 space-y-3">
          {isAuthenticated && (
            <div className="pb-3 border-b border-border">
              <p className="text-sm font-semibold text-foreground">{user?.name}</p>
              <p className="text-xs text-muted-foreground">{user?.email}</p>
            </div>
          )}
          <nav className="space-y-1">
            {navLinks.map((link) => {
              const Icon = link.icon
              return (
                <Link
                  key={link.to}
                  to={link.to}
                  onClick={() => setMobileMenuOpen(false)}
                  activeProps={{ className: 'bg-primary/10 text-primary border-primary/20' }}
                  inactiveProps={{ className: 'text-muted-foreground hover:text-primary hover:bg-muted' }}
                  className="flex items-center gap-3 px-3 py-3 rounded-xl text-sm font-medium border border-transparent transition"
                >
                  <Icon className="w-5 h-5" />
                  {link.label}
                </Link>
              )
            })}
          </nav>
          {isAuthenticated && (
            <button
              onClick={handleLogout}
              className="w-full flex items-center justify-center gap-2 px-3 py-3 rounded-xl border border-primary/20 bg-primary/5 hover:bg-primary/10 text-primary font-medium transition cursor-pointer"
            >
              <LogOut className="w-5 h-5" />
              {t('sidebar.logout')}
            </button>
          )}
        </div>
      )}
    </header>
  )
}
