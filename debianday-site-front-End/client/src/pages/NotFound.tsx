import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { AlertCircle, Home } from "lucide-react";
import { useLocation } from "wouter";
import { useLanguage } from "@/contexts/LanguageContext";

export default function NotFound() {
  const [, setLocation] = useLocation();
  const { language } = useLanguage();

  const handleGoHome = () => {
    setLocation("/");
  };

  return (
    <div className="min-h-screen w-full flex items-center justify-center bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-900 dark:to-slate-950 transition-colors duration-300">
      <Card className="w-full max-w-lg mx-4 shadow-lg border-0 bg-white/80 dark:bg-slate-900/80 backdrop-blur-sm">
        <CardContent className="pt-8 pb-8 text-center">
          <div className="flex justify-center mb-6">
            <div className="relative">
              <div className="absolute inset-0 bg-red-100 dark:bg-red-955/20 rounded-full animate-pulse" />
              <AlertCircle className="relative h-16 w-16 text-red-500" />
            </div>
          </div>

          <h1 className="text-4xl font-bold text-slate-900 dark:text-white mb-2">404</h1>

          <h2 className="text-xl font-semibold text-slate-700 dark:text-slate-200 mb-4">
            {language === 'en-US' ? 'Page Not Found' : 'Página Não Encontrada'}
          </h2>

          <p className="text-slate-655 dark:text-slate-400 mb-8 leading-relaxed text-sm">
            {language === 'en-US' ? (
              <>
                Sorry, the page you are looking for doesn't exist.
                <br />
                It may have been moved or deleted.
              </>
            ) : (
              <>
                Desculpe, a página que você está procurando não existe.
                <br />
                Ela pode ter sido movida ou excluída.
              </>
            )}
          </p>

          <div
            id="not-found-button-group"
            className="flex flex-col sm:flex-row gap-3 justify-center"
          >
            <Button
              onClick={handleGoHome}
              className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2.5 rounded-lg transition-all duration-200 shadow-md hover:shadow-lg cursor-pointer"
            >
              <Home className="w-4 h-4 mr-2" />
              {language === 'en-US' ? 'Go Home' : 'Voltar ao Início'}
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
