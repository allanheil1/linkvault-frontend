"use client";

import { useAuth } from "@/features/auth/AuthProvider";
import { extractFieldErrors, extractGeneralError } from "@/lib/problemDetails";
import { loginSchema, LoginInput } from "@/lib/validation/login";
import { zodResolver } from "@hookform/resolvers/zod";
import { Alert, Box, Button, Card, CardContent, Stack, TextField, Typography } from "@mui/material";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useForm } from "react-hook-form";

export default function LoginPage() {
  const { login } = useAuth();
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    setError: setFieldError,
    clearErrors,
    formState: { errors, isSubmitting },
  } = useForm<LoginInput>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: "", password: "" },
  });

  const onSubmit = async (values: LoginInput) => {
    setError(null);
    clearErrors();

    try {
      await login(values.email, values.password);
      router.replace("/links");
    } catch (submissionError) {
      const fieldErrors = extractFieldErrors(submissionError);
      if (fieldErrors.email) {
        setFieldError("email", { message: fieldErrors.email });
      }
      if (fieldErrors.password) {
        setFieldError("password", { message: fieldErrors.password });
      }

      setError(extractGeneralError(submissionError) || "Invalid credentials or authentication failure.");
    }
  };

  return (
    <Box display="flex" justifyContent="center" alignItems="center" minHeight="100vh" sx={{ background: "linear-gradient(135deg,#f5f7fa,#e4ecf7)" }}>
      <Card sx={{ width: 420, boxShadow: 6 }}>
        <CardContent>
          <Typography variant="h5" fontWeight={800} mb={1} color="primary">
            LinkVault
          </Typography>
          <Typography variant="body2" color="text.secondary" mb={3}>
            Acesse sua conta para gerenciar links, tags e coleções.
          </Typography>

          {error && (
            <Alert severity="error" sx={{ mb: 2 }}>
              {error}
            </Alert>
          )}

          <form onSubmit={handleSubmit(onSubmit)} noValidate>
            <Stack spacing={2}>
              <TextField
                label="Email"
                type="email"
                autoComplete="email"
                {...register("email")}
                error={!!errors.email}
                helperText={errors.email?.message}
              />
              <TextField
                label="Senha"
                type="password"
                autoComplete="current-password"
                {...register("password")}
                error={!!errors.password}
                helperText={errors.password?.message}
              />
              <Button type="submit" variant="contained" color="primary" disabled={isSubmitting} sx={{ py: 1.2 }}>
                {isSubmitting ? "Entrando..." : "Entrar"}
              </Button>
            </Stack>
          </form>
        </CardContent>
      </Card>
    </Box>
  );
}
