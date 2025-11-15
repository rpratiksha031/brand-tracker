import React from "react";
import {
  Box,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Typography,
  Chip,
  CircularProgress,
  IconButton,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
} from "@mui/material";
import {
  CheckCircle as CheckCircleIcon,
  Delete as DeleteIcon,
} from "@mui/icons-material";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { alertAPI } from "../services/api";
import toast from "react-hot-toast";

export default function Alerts() {
  const queryClient = useQueryClient();
  const [selectedAlert, setSelectedAlert] = React.useState(null);

  const {
    data: alertsResponse = {},
    isLoading,
    error,
  } = useQuery({
    queryKey: ["alerts"],
    queryFn: () => alertAPI.getAll({ limit: 100 }),
    refetchInterval: 30000,
  });

  const alerts = alertsResponse?.alerts || [];

  const readMutation = useMutation({
    mutationFn: (id) => alertAPI.markAsRead(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["alerts"] });
      toast.success("Alert marked as read");
    },
    onError: () => toast.error("Failed to mark alert as read"),
  });

  const resolveMutation = useMutation({
    mutationFn: (id) => alertAPI.resolve(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["alerts"] });
      setSelectedAlert(null);
      toast.success("Alert resolved");
    },
    onError: () => toast.error("Failed to resolve alert"),
  });

  const getSeverityColor = (severity) => {
    if (severity === "critical") return "error";
    if (severity === "high") return "warning";
    if (severity === "medium") return "info";
    return "default";
  };

  const getAlertTypeColor = (type) => {
    if (type === "spike") return "error";
    if (type === "negative_sentiment") return "warning";
    if (type === "competitor_mention") return "info";
    return "default";
  };

  return (
    <Box>
      <Typography variant="h4" component="h1" gutterBottom sx={{ mb: 3 }}>
        Alerts
      </Typography>

      {error && (
        <Typography color="error" sx={{ mb: 2 }}>
          Error loading alerts: {error.message}
        </Typography>
      )}

      {isLoading ? (
        <CircularProgress />
      ) : alerts.length === 0 ? (
        <Typography color="textSecondary">
          No alerts at the moment. Your brands are being monitored!
        </Typography>
      ) : (
        <TableContainer component={Paper}>
          <Table>
            <TableHead>
              <TableRow sx={{ backgroundColor: "#f5f5f5" }}>
                <TableCell>Type</TableCell>
                <TableCell>Severity</TableCell>
                <TableCell>Brand</TableCell>
                <TableCell>Message</TableCell>
                <TableCell>Status</TableCell>
                <TableCell>Date</TableCell>
                <TableCell>Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {alerts.map((alert) => (
                <TableRow
                  key={alert._id}
                  sx={{
                    backgroundColor: alert.isRead ? "#f9f9f9" : "#fffbea",
                    opacity: alert.isResolved ? 0.6 : 1,
                  }}
                >
                  <TableCell>
                    <Chip
                      label={alert.type?.replace("_", " ")}
                      color={getAlertTypeColor(alert.type)}
                      size="small"
                      variant="outlined"
                    />
                  </TableCell>
                  <TableCell>
                    <Chip
                      label={alert.severity?.toUpperCase()}
                      color={getSeverityColor(alert.severity)}
                      size="small"
                    />
                  </TableCell>
                  <TableCell>
                    {alert.brandId?.name || "Unknown Brand"}
                  </TableCell>
                  <TableCell>
                    <Typography variant="body2" noWrap sx={{ maxWidth: 300 }}>
                      {alert.message}
                    </Typography>
                  </TableCell>
                  <TableCell>
                    <Chip
                      label={alert.isResolved ? "Resolved" : "Active"}
                      color={alert.isResolved ? "default" : "error"}
                      size="small"
                    />
                  </TableCell>
                  <TableCell>
                    {new Date(alert.createdAt).toLocaleDateString()}
                  </TableCell>
                  <TableCell>
                    <Box sx={{ display: "flex", gap: 1 }}>
                      {!alert.isRead && (
                        <IconButton
                          size="small"
                          onClick={() => readMutation.mutate(alert._id)}
                          title="Mark as read"
                          disabled={readMutation.isPending}
                        >
                          <CheckCircleIcon fontSize="small" />
                        </IconButton>
                      )}
                      {!alert.isResolved && (
                        <IconButton
                          size="small"
                          onClick={() => setSelectedAlert(alert)}
                          title="Resolve alert"
                        >
                          <DeleteIcon fontSize="small" />
                        </IconButton>
                      )}
                    </Box>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      )}

      {/* Resolve Confirmation Dialog */}
      <Dialog
        open={!!selectedAlert}
        onClose={() => setSelectedAlert(null)}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle>Resolve Alert</DialogTitle>
        <DialogContent>
          <Typography variant="body2" sx={{ mt: 2 }}>
            Are you sure you want to resolve this alert?
          </Typography>
          {selectedAlert && (
            <Typography variant="caption" color="textSecondary" sx={{ mt: 1 }}>
              {selectedAlert.message}
            </Typography>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setSelectedAlert(null)}>Cancel</Button>
          <Button
            onClick={() =>
              selectedAlert && resolveMutation.mutate(selectedAlert._id)
            }
            color="error"
            variant="contained"
            disabled={resolveMutation.isPending}
          >
            Resolve
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
