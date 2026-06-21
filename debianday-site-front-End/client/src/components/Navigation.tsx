import { useState } from 'react';
import { Menu, X, LogOut } from 'lucide-react';
import { Link } from 'wouter';
import { trpc } from '@/lib/trpc';
import { useTheme } from '@/contexts/ThemeContext';

export default function Navigation() {
  const [isOpen, setIsOpen] = useState(false);
  const { theme, toggleTheme } = useTheme();

  const { data: user } = trpc.auth.me.useQuery(undefined, {
    staleTime: 60_000,
    retry: false,
  });

  const logoutMutation = trpc.auth.logout.useMutation({
    onSuccess: () => {
      window.location.href = "/";
    },
  });

  const isAdmin = user?.role === 'admin' || user?.role === 'sysadmin';

  const navItems = [
    { label: 'Início', href: '/' },
    { label: 'Sobre o Evento', href: '/#about' },
    { label: 'Programação', href: '/agenda' },
    { label: 'Patrocinadores', href: '/patrocinadores' },
    { label: 'Organização', href: '/organizacao' },
  ];

  if (user && isAdmin) {
    navItems.push({ label: 'Inscritos', href: '/inscritos' });
    navItems.push({ label: 'Credenciamento', href: '/credenciamento' });
  }

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 bg-white/75 dark:bg-slate-900/75 backdrop-blur-md border-b border-gray-200/50 dark:border-slate-800/50 shadow-sm transition-all duration-300">
      <div className="container">
        <div className="flex items-center justify-between h-16 md:h-20">
          <Link href="/">
            <a className="flex items-center gap-2">
              <img
                src="/images/logo.webp"
                alt="Debian Day João Pessoa 2026"
                className="h-10 md:h-14 w-auto object-contain"
                width={160}
                height={56}
              />
            </a>
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center gap-6">
            {navItems.map((item) => (
              <a
                key={item.href}
                href={item.href}
                className="text-gray-700 dark:text-slate-200 hover:text-red-650 dark:hover:text-red-500 font-medium transition-colors duration-200"
              >
                {item.label}
              </a>
            ))}
          </div>

          {/* Desktop right buttons */}
          <div className="hidden md:flex items-center gap-3">
            {user ? (
              <>
                <button
                  onClick={() => logoutMutation.mutate()}
                  className="flex items-center gap-1.5 px-3 py-2 text-sm font-semibold text-red-600 dark:text-red-400 hover:text-red-700 dark:hover:text-red-300 border border-red-200 dark:border-red-900/50 hover:border-red-400 dark:hover:border-red-800 rounded transition-all duration-200 cursor-pointer"
                  title="Sair"
                >
                  <LogOut className="w-4 h-4" />
                  Sair
                </button>
              </>
            ) : (
              <>
                {/* DESATIVADO PROVISORIAMENTE: Botão de login */}
                {/*
                <a
                  href="http://localhost:3000/login"
                  className="flex items-center gap-1.5 px-3 py-2 text-sm font-semibold text-gray-600 dark:text-slate-300 hover:text-gray-900 dark:hover:text-white border border-gray-200 dark:border-slate-800 hover:border-gray-400 dark:hover:border-slate-650 rounded transition-all duration-200"
                >
                  Login
                </a>
                */}
                {/* botão de inscrição */}
                {/* 
                <a
                  href="http://localhost:3000/register"
                  className="px-6 py-2 bg-red-600 hover:bg-red-700 text-white font-semibold rounded transition-colors duration-200 shadow-md shadow-red-600/10"
                >
                  Inscrever-se
                </a> 
                */}
              </>
            )}
          </div>

          {/* Mobile Menu Actions */}
          <div className="flex items-center gap-2 md:hidden">
            <button
              onClick={() => setIsOpen(!isOpen)}
              className="p-2 hover:bg-gray-100 dark:hover:bg-slate-800 rounded-xl transition-colors text-gray-700 dark:text-slate-300"
              aria-label="Toggle menu"
            >
              {isOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
          </div>
        </div>

        {/* Mobile Navigation */}
        {isOpen && (
          <div className="md:hidden border-t border-gray-200 dark:border-slate-800 bg-white dark:bg-slate-900 transition-colors duration-300">
            <div className="flex flex-col gap-4 p-4">
              {navItems.map((item) => (
                <a
                  key={item.href}
                  href={item.href}
                  className="text-gray-700 dark:text-slate-200 hover:text-red-600 dark:hover:text-red-500 font-medium transition-colors duration-200 py-2"
                  onClick={() => setIsOpen(false)}
                >
                  {item.label}
                </a>
              ))}

              {user ? (
                <>
                  <button
                    onClick={() => {
                      setIsOpen(false);
                      logoutMutation.mutate();
                    }}
                    className="flex items-center gap-2 text-red-600 dark:text-red-400 hover:text-red-700 dark:hover:text-red-300 font-medium py-2 transition-colors text-left w-full cursor-pointer"
                  >
                    <LogOut className="w-4 h-4" />
                    Sair da Conta
                  </button>
                </>
              ) : (
                <>
                  {/* DESATIVADO PROVISORIAMENTE: Botão de login */}
                  {/*
                  <a
                    href="http://localhost:3000/login"
                    className="flex items-center gap-2 text-gray-600 dark:text-slate-300 hover:text-gray-900 dark:hover:text-white font-medium py-2 transition-colors"
                    onClick={() => setIsOpen(false)}
                  >
                    Login
                  </a>
                  */}
                  {/* botão de inscrição */}
                  {/* 
                  <a 
                    href="http://localhost:3000/register"
                    className="px-6 py-2 bg-red-600 hover:bg-red-700 text-white font-semibold rounded transition-colors duration-200 text-center shadow-md"
                    onClick={() => setIsOpen(false)}
                  >
                    Inscrever-se
                  </a>
                  */}
                </>
              )}
            </div>
          </div>
        )}
      </div>
    </nav>
  );
}
