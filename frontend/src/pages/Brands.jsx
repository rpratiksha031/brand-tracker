import React, { useState } from "react";
import {
  Box,
  Button,
  Card,
  CardContent,
  CardHeader,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Grid,
  TextField,
  Typography,
  CircularProgress,
  IconButton,
  Chip,
  Alert,
  FormControlLabel,
  Switch,
} from "@mui/material";
import { Delete as DeleteIcon, Edit as EditIcon } from "@mui/icons-material";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { brandAPI } from "../services/api";
import toast from "react-hot-toast";

export default function Brands() {
  const [open, setOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [formData, setFormData] = useState({
    name: "",
    keywords: "",
    competitors: "",
  });
  const queryClient = useQueryClient();
  const [generateSample, setGenerateSample] = useState(false);
  const [sampleCount, setSampleCount] = useState(30);

  const { data: brands = [], isLoading } = useQuery({
    queryKey: ["brands"],
    queryFn: () => brandAPI.getAll(),
  });

  const createMutation = useMutation({
    mutationFn: (data) => brandAPI.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["brands"] });
      toast.success("Brand created successfully!");
      handleClose();
    },
    onError: (error) => {
      const message =
        error?.response?.data?.error ||
        error?.message ||
        "Failed to create brand";
      toast.error(message);
    },
  });

  const createAndTrackMutation = useMutation({
    mutationFn: (data) => brandAPI.createAndTrack(data),
    onSuccess: (res) => {
      queryClient.invalidateQueries({ queryKey: ["brands"] });
      toast.success(
        `Brand created and ${res?.mentionsCreated || 0} mentions generated!`
      );
      handleClose();
    },
    onError: (error) => {
      const message =
        error?.response?.data?.error ||
        error?.message ||
        "Failed to create and track brand";
      toast.error(message);
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }) => brandAPI.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["brands"] });
      toast.success("Brand updated successfully!");
      handleClose();
    },
    onError: (error) => {
      const message =
        error?.response?.data?.error ||
        error?.message ||
        "Failed to update brand";
      toast.error(message);
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => brandAPI.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["brands"] });
      toast.success("Brand deleted successfully!");
    },
    onError: (error) => {
      const message =
        error?.response?.data?.error ||
        error?.message ||
        "Failed to delete brand";
      toast.error(message);
    },
  });

  const handleOpen = () => {
    setEditingId(null);
    setFormData({ name: "", keywords: "", competitors: "" });
    setOpen(true);
  };

  const handleEdit = (brand) => {
    setEditingId(brand._id);
    setFormData({
      name: brand.name,
      keywords: brand.keywords.join(", "),
      competitors: brand.competitors.join(", "),
    });
    setOpen(true);
  };

  const handleClose = () => {
    setOpen(false);
    setEditingId(null);
  };

  const handleSubmit = () => {
    if (!formData.name.trim()) {
      toast.error("Brand name is required");
      return;
    }

    const data = {
      name: formData.name,
      keywords: formData.keywords
        .split(",")
        .map((k) => k.trim())
        .filter(Boolean),
      competitors: formData.competitors
        .split(",")
        .map((c) => c.trim())
        .filter(Boolean),
    };

    if (editingId) {
      updateMutation.mutate({ id: editingId, data });
    } else {
      if (generateSample) {
        createAndTrackMutation.mutate({
          ...data,
          generate: true,
          count: sampleCount,
        });
      } else {
        createMutation.mutate(data);
      }
    }
  };

  return (
    <Box>
      <Box sx={{ display: "flex", justifyContent: "space-between", mb: 3 }}>
        <Typography variant="h4" component="h1">
          Brands
        </Typography>
        <Button variant="contained" onClick={handleOpen}>
          Add Brand
        </Button>
      </Box>

      {isLoading ? (
        <CircularProgress />
      ) : brands.length === 0 ? (
        <Alert severity="info">
          No brands yet. Create your first brand to start tracking mentions!
        </Alert>
      ) : (
        <Grid container spacing={3}>
          {brands.map((brand) => (
            <Grid item xs={12} sm={6} md={4} key={brand._id}>
              <Card>
                <CardHeader
                  title={brand.name}
                  action={
                    <Box>
                      <IconButton
                        size="small"
                        onClick={() => handleEdit(brand)}
                      >
                        <EditIcon />
                      </IconButton>
                      <IconButton
                        size="small"
                        onClick={() => deleteMutation.mutate(brand._id)}
                      >
                        <DeleteIcon />
                      </IconButton>
                    </Box>
                  }
                />
                <CardContent>
                  <Box sx={{ mb: 2 }}>
                    <Typography variant="body2" color="textSecondary">
                      Keywords
                    </Typography>
                    <Box
                      sx={{ display: "flex", gap: 1, flexWrap: "wrap", mt: 1 }}
                    >
                      {brand.keywords.map((kw) => (
                        <Chip key={kw} label={kw} size="small" />
                      ))}
                    </Box>
                  </Box>
                  <Box>
                    <Typography variant="body2" color="textSecondary">
                      Competitors
                    </Typography>
                    <Box
                      sx={{ display: "flex", gap: 1, flexWrap: "wrap", mt: 1 }}
                    >
                      {brand.competitors.map((comp) => (
                        <Chip
                          key={comp}
                          label={comp}
                          size="small"
                          variant="outlined"
                        />
                      ))}
                    </Box>
                  </Box>
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>
      )}

      <Dialog open={open} onClose={handleClose} maxWidth="sm" fullWidth>
        <DialogTitle>{editingId ? "Edit Brand" : "Create Brand"}</DialogTitle>
        <DialogContent sx={{ pt: 2 }}>
          <TextField
            fullWidth
            label="Brand Name"
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            sx={{ mb: 2 }}
          />
          <TextField
            fullWidth
            label="Keywords (comma separated)"
            value={formData.keywords}
            onChange={(e) =>
              setFormData({ ...formData, keywords: e.target.value })
            }
            sx={{ mb: 2 }}
          />
          <TextField
            fullWidth
            label="Competitors (comma separated)"
            value={formData.competitors}
            onChange={(e) =>
              setFormData({ ...formData, competitors: e.target.value })
            }
          />
          {!editingId && (
            <Box sx={{ mt: 2, display: "flex", alignItems: "center", gap: 2 }}>
              <FormControlLabel
                control={
                  <Switch
                    checked={generateSample}
                    onChange={(e) => setGenerateSample(e.target.checked)}
                  />
                }
                label="Generate sample mentions"
              />
              {generateSample && (
                <TextField
                  label="Count"
                  type="number"
                  value={sampleCount}
                  onChange={(e) => setSampleCount(Number(e.target.value || 0))}
                  sx={{ width: 100 }}
                  inputProps={{ min: 1, max: 1000 }}
                />
              )}
            </Box>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={handleClose}>Cancel</Button>
          <Button
            onClick={handleSubmit}
            variant="contained"
            disabled={createMutation.isPending || updateMutation.isPending}
          >
            {editingId ? "Update" : "Create"}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
