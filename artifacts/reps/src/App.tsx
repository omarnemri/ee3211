import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Toaster } from '@/components/ui/toaster';
import { TooltipProvider } from '@/components/ui/tooltip';
import { Workspace } from '@/pages/Workspace';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      refetchOnWindowFocus: false,
      staleTime: 5 * 60 * 1000,
    },
  },
});

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        {/* SPA, no wouter needed, Workspace occupies 100vw/100vh */}
        <Workspace />
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
