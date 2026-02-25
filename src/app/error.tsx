"use client";

import { Box, Button, Paper, Stack, Typography } from "@mui/material";
import { useEffect } from "react";

type GlobalErrorProps = {
  error: Error & { digest?: string };
  reset: () => void;
};

export default function GlobalError({ error, reset }: GlobalErrorProps) {
  useEffect(() => {
    if (process.env.NODE_ENV !== "production") {
      console.error(error);
    }
  }, [error]);

  return (
    <Box
      sx={{
        minHeight: "100vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        px: 2,
      }}
    >
      <Paper sx={{ width: "100%", maxWidth: 560, p: 4 }}>
        <Stack spacing={2}>
          <Typography variant="h5" color="primary">
            Unexpected application error
          </Typography>
          <Typography color="text.secondary">
            Try again. If the issue persists, refresh the page or sign in again.
          </Typography>
          <Stack direction={{ xs: "column", sm: "row" }} spacing={1.5}>
            <Button variant="contained" onClick={reset}>
              Try again
            </Button>
            <Button variant="outlined" href="/links">
              Go to Links
            </Button>
          </Stack>
        </Stack>
      </Paper>
    </Box>
  );
}
