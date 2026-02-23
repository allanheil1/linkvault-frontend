"use client";

import { RequireAuth } from "@/features/auth/RequireAuth";
import { useAuth } from "@/features/auth/AuthProvider";
import { AppBar, Button, Container, Stack, Toolbar, Typography } from "@mui/material";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { PropsWithChildren } from "react";

function NavLink({ href, label }: { href: string; label: string }) {
  const pathname = usePathname();
  const active = pathname.startsWith(href);
  return (
    <Button
      component={Link}
      href={href}
      color={active ? "secondary" : "inherit"}
      sx={{ textTransform: "none", fontWeight: active ? 700 : 500 }}
    >
      {label}
    </Button>
  );
}

function TopBar() {
  const { user, logout } = useAuth();

  return (
    <AppBar position="sticky" color="default" elevation={1} sx={{ mb: 3 }}>
      <Toolbar sx={{ justifyContent: "space-between", gap: 2 }}>
        <Stack direction="row" spacing={1} alignItems="center">
          <Typography variant="h6" fontWeight={800} color="primary">
            LinkVault
          </Typography>
          <NavLink href="/links" label="Links" />
          <NavLink href="/tags" label="Tags" />
          <NavLink href="/collections" label="Coleções" />
        </Stack>
        <Stack direction="row" spacing={2} alignItems="center">
          <Typography variant="body2" color="text.secondary">
            {user?.email}
          </Typography>
          <Button variant="outlined" color="primary" onClick={logout} sx={{ textTransform: "none" }}>
            Sair
          </Button>
        </Stack>
      </Toolbar>
    </AppBar>
  );
}

export default function ProtectedLayout({ children }: PropsWithChildren) {
  return (
    <RequireAuth>
      <TopBar />
      <Container maxWidth="lg" sx={{ pb: 6 }}>
        {children}
      </Container>
    </RequireAuth>
  );
}
