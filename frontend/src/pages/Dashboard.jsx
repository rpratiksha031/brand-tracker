import React from "react";
import {
  Box,
  Typography,
  Grid,
  Card,
  CardContent,
  CardHeader,
  CircularProgress,
  Chip,
  Button,
} from "@mui/material";
import { useAuth } from "../context/useAuthHook";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { brandAPI, mentionAPI, alertAPI, demoAPI } from "../services/api";
import { TrendingUp, TrendingDown } from "@mui/icons-material";
import toast from "react-hot-toast";

export default function Dashboard() {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  const { data: brands = [] } = useQuery({
    queryKey: ["brands"],
    queryFn: () => brandAPI.getAll(),
  });

  const { data: mentionsData = { mentions: [], pagination: {} } } = useQuery({
    queryKey: ["mentions-recent"],
    queryFn: () => mentionAPI.getAll({ limit: 5 }),
  });

  const { data: alerts = [] } = useQuery({
    queryKey: ["alerts-unread"],
    queryFn: () => alertAPI.getAll({ limit: 5 }),
  });

  const demoMutation = useMutation({
    mutationFn: () => demoAPI.generateData(),
    onSuccess: (data) => {
      toast.success(
        `Generated ${data.data.mentionsGenerated} mentions and ${data.data.alertsGenerated} alerts!`
      );
      queryClient.invalidateQueries({ queryKey: ["brands"] });
      queryClient.invalidateQueries({ queryKey: ["mentions-recent"] });
      queryClient.invalidateQueries({ queryKey: ["alerts-unread"] });
      queryClient.invalidateQueries({ queryKey: ["analytics"] });
    },
    onError: () => toast.error("Failed to generate demo data"),
  });

  const mentions = mentionsData.mentions || [];
  const totalMentions = mentionsData.pagination?.total || 0;

  const positiveCount = mentions.filter(
    (m) => m.sentiment?.label === "positive"
  ).length;
  const negativeCount = mentions.filter(
    (m) => m.sentiment?.label === "negative"
  ).length;
  const averageSentiment =
    mentions.length > 0
      ? (
          mentions.reduce((sum, m) => sum + (m.sentiment?.score || 0), 0) /
          mentions.length
        ).toFixed(2)
      : 0;

  return (
    <Box>
      <Box
        sx={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          mb: 3,
        }}
      >
        <Typography variant="h4" component="h1">
          Welcome, {user?.name}!
        </Typography>
        {brands.length === 0 && (
          <Button
            variant="contained"
            color="primary"
            onClick={() => demoMutation.mutate()}
            disabled={demoMutation.isPending}
          >
            {demoMutation.isPending ? "Generating..." : "Generate Demo Data"}
          </Button>
        )}
      </Box>

      <Grid container spacing={3}>
        <Grid item xs={12} sm={6} md={3}>
          <Card sx={{ height: "100%" }}>
            <CardHeader
              title="Total Brands"
              subheader="Tracked brands"
              titleTypographyProps={{ variant: "body2" }}
              subheaderTypographyProps={{ variant: "caption" }}
            />
            <CardContent>
              <Typography variant="h4">{brands.length}</Typography>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} sm={6} md={3}>
          <Card sx={{ height: "100%" }}>
            <CardHeader
              title="Total Mentions"
              subheader="All platforms"
              titleTypographyProps={{ variant: "body2" }}
              subheaderTypographyProps={{ variant: "caption" }}
            />
            <CardContent>
              <Typography variant="h4">{totalMentions}</Typography>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} sm={6} md={3}>
          <Card sx={{ height: "100%" }}>
            <CardHeader
              title="Active Alerts"
              subheader="Unread alerts"
              titleTypographyProps={{ variant: "body2" }}
              subheaderTypographyProps={{ variant: "caption" }}
            />
            <CardContent>
              <Typography variant="h4">{alerts.length}</Typography>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} sm={6} md={3}>
          <Card sx={{ height: "100%" }}>
            <CardHeader
              title="Avg Sentiment"
              subheader="Overall score"
              titleTypographyProps={{ variant: "body2" }}
              subheaderTypographyProps={{ variant: "caption" }}
            />
            <CardContent>
              <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                <Typography variant="h4">{averageSentiment}</Typography>
                {averageSentiment > 0 ? (
                  <TrendingUp sx={{ color: "green" }} />
                ) : (
                  <TrendingDown sx={{ color: "red" }} />
                )}
              </Box>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} md={6}>
          <Card>
            <CardHeader title="Sentiment Distribution" />
            <CardContent>
              <Box sx={{ display: "flex", gap: 2 }}>
                <Box>
                  <Typography variant="body2" color="textSecondary">
                    Positive
                  </Typography>
                  <Chip
                    label={positiveCount}
                    color="success"
                    variant="outlined"
                  />
                </Box>
                <Box>
                  <Typography variant="body2" color="textSecondary">
                    Negative
                  </Typography>
                  <Chip
                    label={negativeCount}
                    color="error"
                    variant="outlined"
                  />
                </Box>
                <Box>
                  <Typography variant="body2" color="textSecondary">
                    Neutral
                  </Typography>
                  <Chip
                    label={mentions.length - positiveCount - negativeCount}
                    variant="outlined"
                  />
                </Box>
              </Box>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} md={6}>
          <Card>
            <CardHeader title="Recent Mentions" />
            <CardContent>
              {mentions.length === 0 ? (
                <Typography color="textSecondary">
                  No mentions yet. Start tracking brands!
                </Typography>
              ) : (
                <Box sx={{ display: "flex", flexDirection: "column", gap: 1 }}>
                  {mentions.slice(0, 3).map((mention) => (
                    <Box
                      key={mention._id}
                      sx={{
                        p: 1,
                        border: "1px solid #eee",
                        borderRadius: 1,
                      }}
                    >
                      <Box
                        sx={{
                          display: "flex",
                          justifyContent: "space-between",
                          alignItems: "center",
                        }}
                      >
                        <Typography variant="body2" noWrap sx={{ flex: 1 }}>
                          {mention.content?.substring(0, 50)}...
                        </Typography>
                        <Chip
                          label={mention.sentiment?.label || "neutral"}
                          size="small"
                          color={
                            mention.sentiment?.label === "positive"
                              ? "success"
                              : mention.sentiment?.label === "negative"
                              ? "error"
                              : "default"
                          }
                          variant="outlined"
                        />
                      </Box>
                      <Typography variant="caption" color="textSecondary">
                        {mention.platform} •{" "}
                        {new Date(mention.publishedAt).toLocaleDateString()}
                      </Typography>
                    </Box>
                  ))}
                </Box>
              )}
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  );
}
