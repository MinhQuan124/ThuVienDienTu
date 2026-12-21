import React from "react";
import {
  Dialog,
  DialogContent,
  IconButton,
  Typography,
  Box,
} from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import { FacebookIcon, PhoneIcon, ZaloIcon } from "@/icons";
import { EmailRounded } from "@mui/icons-material";

export default function SupportTab({ open, onClose }) {
  return (
    <Dialog open={open} onClose={onClose} maxWidth="xs" fullWidth>
      <DialogContent sx={{ position: "relative", p: 3 }}>
        <IconButton
          onClick={onClose}
          sx={{ position: "absolute", top: 8, right: 8 }}
        >
          <CloseIcon />
        </IconButton>

        <Box textAlign="center" mb={2}>
          <Typography variant="h6" fontWeight={600}>
            Bạn cần hỗ trợ
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Liên hệ với chúng tôi qua
          </Typography>
        </Box>

        <Box display="flex" flexDirection="column" gap={2}>
          <Box className="flex items-center gap-2 bg-gray-100 px-4 py-2 rounded-lg">
            <PhoneIcon className="text-green-600" />
            <span>0211.862.662 - 0211.847.182</span>
          </Box>

          <Box className="flex items-center gap-2 bg-gray-100 px-4 py-2 rounded-lg">
            <EmailRounded className="text-red-500" />
            <span>thuvienphutho@gmail.com</span>
          </Box>
        </Box>

        <Typography textAlign="center" my={2} color="text.secondary">
          hoặc
        </Typography>

        <Box display="flex" gap={2}>
          <a
            href="https://facebook.com"
            target="_blank"
            rel="noopener noreferrer"
            className="flex-1 flex items-center justify-center gap-2 bg-blue-100 px-4 py-2 rounded-lg"
          >
            <FacebookIcon className="text-blue-600" />
            Facebook
          </a>

          <a
            href="https://zalo.me"
            target="_blank"
            rel="noopener noreferrer"
            className="flex-1 flex items-center justify-center gap-2 bg-cyan-100 px-4 py-2 rounded-lg"
          >
            <ZaloIcon className="text-cyan-600" />
            Zalo
          </a>
        </Box>
      </DialogContent>
    </Dialog>
  );
}
