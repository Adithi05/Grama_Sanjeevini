import { useState } from "react";
import { useLocation } from "wouter";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { LogIn, Building2, AlertCircle } from "lucide-react";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { useLoginPharmacist } from "@workspace/api-client-react";
import { useSession } from "@/hooks/use-session";

const formSchema = z.object({
  username: z.string().min(1, "Username is required"),
  password: z.string().min(1, "Password is required"),
});

type FormValues = z.infer<typeof formSchema>;

export default function Login() {
  const [, navigate] = useLocation();
  const { login } = useSession();
  const [serverError, setServerError] = useState<string | null>(null);

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: { username: "", password: "" },
  });

  const loginMutation = useLoginPharmacist({
    mutation: {
      onSuccess: (session) => {
        login(session);
        navigate("/dashboard");
      },
      onError: () => {
        setServerError("Invalid username or password. Please try again.");
      },
    },
  });

  const onSubmit = (values: FormValues) => {
    setServerError(null);
    loginMutation.mutate({ data: values });
  };

  return (
    <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center px-4 py-10 bg-primary/5">
      <Card className="w-full max-w-md border-primary/20">
        <CardHeader className="text-center space-y-3">
          <div className="mx-auto h-14 w-14 rounded-full bg-primary/10 flex items-center justify-center">
            <Building2 className="h-7 w-7 text-primary" />
          </div>
          <CardTitle className="text-3xl font-serif text-primary">
            Pharmacist Sign In
          </CardTitle>
          <CardDescription>
            Access your pharmacy's dashboard to manage stock and expiry.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Form {...form}>
            <form
              onSubmit={form.handleSubmit(onSubmit)}
              className="space-y-5"
              data-testid="form-login"
            >
              <FormField
                control={form.control}
                name="username"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Username</FormLabel>
                    <FormControl>
                      <Input
                        placeholder="e.g. ravi"
                        autoComplete="username"
                        data-testid="input-username"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="password"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Password</FormLabel>
                    <FormControl>
                      <Input
                        type="password"
                        placeholder="Enter your password"
                        autoComplete="current-password"
                        data-testid="input-password"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {serverError && (
                <Alert
                  variant="destructive"
                  data-testid="login-error"
                >
                  <AlertCircle className="h-4 w-4" />
                  <AlertDescription>{serverError}</AlertDescription>
                </Alert>
              )}

              <Button
                type="submit"
                size="lg"
                className="w-full"
                disabled={loginMutation.isPending}
                data-testid="btn-login-submit"
              >
                <LogIn className="mr-2 h-5 w-5" />
                {loginMutation.isPending ? "Signing in..." : "Sign In"}
              </Button>
            </form>
          </Form>

          <div className="mt-6 p-4 rounded-lg bg-muted/40 border text-sm space-y-1.5">
            <div className="font-semibold text-foreground">Demo accounts</div>
            <div className="text-muted-foreground">
              Usernames: <span className="font-mono">ravi</span>,{" "}
              <span className="font-mono">meera</span>,{" "}
              <span className="font-mono">anand</span>,{" "}
              <span className="font-mono">shanti</span>,{" "}
              <span className="font-mono">vinod</span>
            </div>
            <div className="text-muted-foreground">
              Password: <span className="font-mono">pharmacy123</span>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
