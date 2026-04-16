import { Switch, Route, Router as WouterRouter } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/not-found";
import Layout from "@/components/Layout";
import Dashboard from "@/pages/Dashboard";
import Students from "@/pages/Students";
import NewStudent from "@/pages/NewStudent";
import StudentProfile from "@/pages/StudentProfile";
import TutorSession from "@/pages/TutorSession";
import NewQuiz from "@/pages/NewQuiz";
import QuizPage from "@/pages/QuizPage";
import Courses from "@/pages/Courses";
import CourseDetail from "@/pages/CourseDetail";
import ConceptExplorer from "@/pages/ConceptExplorer";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      refetchOnWindowFocus: false,
      staleTime: 30000,
    },
  },
});

function Router() {
  return (
    <Layout>
      <Switch>
        <Route path="/" component={Dashboard} />
        <Route path="/students" component={Students} />
        <Route path="/students/new" component={NewStudent} />
        <Route path="/students/:id/tutor" component={TutorSession} />
        <Route path="/students/:id/quiz/new" component={NewQuiz} />
        <Route path="/students/:id" component={StudentProfile} />
        <Route path="/quiz/:id" component={QuizPage} />
        <Route path="/courses" component={Courses} />
        <Route path="/courses/:id" component={CourseDetail} />
        <Route path="/concepts" component={ConceptExplorer} />
        <Route component={NotFound} />
      </Switch>
    </Layout>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
          <Router />
        </WouterRouter>
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
