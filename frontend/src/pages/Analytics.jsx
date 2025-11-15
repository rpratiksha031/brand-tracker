import React, { useState } from "react";
import {
  Box,
  Card,
  CardContent,
  CardHeader,
  Grid,
  Typography,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  CircularProgress,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Chip,
  Alert,
} from "@mui/material";
import { useQuery } from "@tanstack/react-query";
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";
import { mentionAPI, brandAPI } from "../services/api";

export default function Analytics() {
  const [selectedBrandId, setSelectedBrandId] = useState("");
  const [days, setDays] = useState(7);

  const { data: brands = [] } = useQuery({
    queryKey: ["brands"],
    queryFn: () => brandAPI.getAll(),
  });

  const { data: analytics = {}, isLoading } = useQuery({
    queryKey: ["analytics", selectedBrandId, days],
    queryFn: () =>
      selectedBrandId
        ? mentionAPI.getAnalytics(selectedBrandId, days)
        : Promise.resolve({}),
    enabled: !!selectedBrandId,
  });

  const sentimentData = analytics.sentiment || [];
  const platformData = (analytics.platforms || []).map((p) => ({
    name: p._id,
    value: p.count,
  }));
  const sentimentByDay = analytics.timeSeries || [];
  const topTopics = (analytics.topTopics || []).slice(0, 5) || [];
  const trend = analytics.trend || {};
  const sentimentAnalysis = analytics.sentimentAnalysis || {};

  const COLORS = ["#10b981", "#ef4444", "#f3f4f6"];

  return (
    <Box>
      <Typography variant="h4" component="h1" gutterBottom sx={{ mb: 3 }}>
        Analytics & Insights
      </Typography>

      <Box sx={{ display: "flex", gap: 2, mb: 3, flexWrap: "wrap" }}>
        <FormControl sx={{ minWidth: 200 }}>
          <InputLabel>Select Brand</InputLabel>
          <Select
            value={selectedBrandId}
            onChange={(e) => setSelectedBrandId(e.target.value)}
            label="Select Brand"
          >
            <MenuItem value="">Choose a brand...</MenuItem>
            {brands.map((brand) => (
              <MenuItem key={brand._id} value={brand._id}>
                {brand.name}
              </MenuItem>
            ))}
          </Select>
        </FormControl>

        <FormControl sx={{ minWidth: 150 }}>
          <InputLabel>Time Period</InputLabel>
          <Select
            value={days}
            onChange={(e) => setDays(e.target.value)}
            label="Time Period"
          >
            <MenuItem value={1}>Last 24 Hours</MenuItem>
            <MenuItem value={7}>Last 7 Days</MenuItem>
            <MenuItem value={30}>Last 30 Days</MenuItem>
            <MenuItem value={90}>Last 90 Days</MenuItem>
          </Select>
        </FormControl>
      </Box>

      {!selectedBrandId ? (
        <Typography color="textSecondary">
          Select a brand to view analytics
        </Typography>
      ) : isLoading ? (
        <CircularProgress />
      ) : (
        <Grid container spacing={3}>
          {/* Trend & Health Card */}
          <Grid item xs={12} md={6}>
            <Card>
              <CardHeader title="Trend Analysis" />
              <CardContent>
                {trend?.direction ? (
                  <Box sx={{ mb: 2 }}>
                    <Box sx={{ display: "flex", gap: 2, mb: 2 }}>
                      <Chip
                        label={`Trend: ${trend.direction?.toUpperCase()}`}
                        color={
                          trend.direction === "rising"
                            ? "error"
                            : trend.direction === "declining"
                            ? "warning"
                            : "default"
                        }
                        size="small"
                      />
                      <Chip
                        label={`${trend.changePercent?.toFixed(1)}% change`}
                        variant="outlined"
                        size="small"
                      />
                    </Box>
                    <Typography variant="body2" color="textSecondary">
                      {trend.analysis}
                    </Typography>
                  </Box>
                ) : (
                  <Typography color="textSecondary">
                    No trend data available
                  </Typography>
                )}
              </CardContent>
            </Card>
          </Grid>

          {/* Health Score Card */}
          <Grid item xs={12} md={6}>
            <Card>
              <CardHeader title="Brand Health Score" />
              <CardContent>
                {sentimentAnalysis?.healthScore ? (
                  <Box>
                    <Chip
                      label={sentimentAnalysis.healthScore?.toUpperCase()}
                      color={
                        sentimentAnalysis.healthScore === "excellent"
                          ? "success"
                          : sentimentAnalysis.healthScore === "good"
                          ? "info"
                          : sentimentAnalysis.healthScore === "critical"
                          ? "error"
                          : "warning"
                      }
                      size="medium"
                      sx={{ mb: 2 }}
                    />
                    <Typography variant="body2" color="textSecondary">
                      Score: {sentimentAnalysis.sentimentScore?.toFixed(2)}
                    </Typography>
                    <Typography variant="caption" color="textSecondary">
                      Based on {sentimentAnalysis.total} mentions
                    </Typography>
                  </Box>
                ) : (
                  <Typography color="textSecondary">
                    No health data available
                  </Typography>
                )}
              </CardContent>
            </Card>
          </Grid>

          {/* Mentions Timeline Chart */}
          <Grid item xs={12}>
            <Card>
              <CardHeader title="Mentions Over Time" />
              <CardContent>
                {sentimentByDay.length === 0 ? (
                  <Typography color="textSecondary">
                    No data available
                  </Typography>
                ) : (
                  <ResponsiveContainer width="100%" height={300}>
                    <LineChart data={sentimentByDay}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="_id" />
                      <YAxis />
                      <Tooltip />
                      <Legend />
                      <Line
                        type="monotone"
                        dataKey="count"
                        stroke="#3b82f6"
                        name="Mention Count"
                      />
                    </LineChart>
                  </ResponsiveContainer>
                )}
              </CardContent>
            </Card>
          </Grid>

          {/* Sentiment Distribution */}
          <Grid item xs={12} md={6}>
            <Card>
              <CardHeader title="Sentiment Distribution" />
              <CardContent>
                {sentimentData.length === 0 ? (
                  <Typography color="textSecondary">
                    No sentiment data
                  </Typography>
                ) : (
                  <ResponsiveContainer width="100%" height={250}>
                    <PieChart>
                      <Pie
                        data={sentimentData}
                        dataKey="count"
                        nameKey="_id"
                        cx="50%"
                        cy="50%"
                        outerRadius={80}
                        label
                      >
                        {sentimentData.map((entry, index) => (
                          <Cell
                            key={`cell-${index}`}
                            fill={COLORS[index % COLORS.length]}
                          />
                        ))}
                      </Pie>
                      <Tooltip />
                    </PieChart>
                  </ResponsiveContainer>
                )}
              </CardContent>
            </Card>
          </Grid>

          {/* Platform Breakdown */}
          <Grid item xs={12} md={6}>
            <Card>
              <CardHeader title="Platform Breakdown" />
              <CardContent>
                {platformData.length === 0 ? (
                  <Typography color="textSecondary">
                    No platform data
                  </Typography>
                ) : (
                  <ResponsiveContainer width="100%" height={250}>
                    <BarChart data={platformData}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="name" />
                      <YAxis />
                      <Tooltip />
                      <Bar dataKey="value" fill="#8b5cf6" name="Mentions" />
                    </BarChart>
                  </ResponsiveContainer>
                )}
              </CardContent>
            </Card>
          </Grid>

          {/* Top Topics */}
          <Grid item xs={12}>
            <Card>
              <CardHeader title="Top Topics" />
              <CardContent>
                {topTopics.length === 0 ? (
                  <Typography color="textSecondary">No topics found</Typography>
                ) : (
                  <Box
                    sx={{ display: "flex", flexDirection: "column", gap: 1 }}
                  >
                    {topTopics.map((topic, idx) => (
                      <Box
                        key={idx}
                        sx={{
                          display: "flex",
                          justifyContent: "space-between",
                          alignItems: "center",
                          p: 1.5,
                          backgroundColor: "#f9fafb",
                          borderRadius: 1,
                          border: "1px solid #e5e7eb",
                        }}
                      >
                        <Typography
                          variant="body2"
                          sx={{ textTransform: "capitalize", fontWeight: 500 }}
                        >
                          {topic._id}
                        </Typography>
                        <Chip
                          label={`${topic.count} mentions`}
                          size="small"
                          color="primary"
                          variant="outlined"
                        />
                      </Box>
                    ))}
                  </Box>
                )}
              </CardContent>
            </Card>
          </Grid>
        </Grid>
      )}
    </Box>
  );
}
