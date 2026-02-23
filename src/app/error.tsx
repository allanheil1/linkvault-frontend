"use client";

import { Box, Button, Typography } from "@mui/material";

export default function GlobalError({ reset }: { error: Error; reset: () => void }) {
  return (
    <Box minHeight="60vh" display="flex" flexDirection="column" alignItems="center" justifyContent="center" gap={2}>
      <Typography variant="h5" fontWeight={800} color="primary">
        Algo deu errado
      </Typography>
      <Typography color="text.secondary">Tente novamente ou volte para a página inicial.</Typography>
      <Button variant="contained" onClick={reset}>
        Tentar novamente
      </Button>
    </Box>
  );
}
