import React, { useState } from "react";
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
  TextField,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  Button,
} from "@mui/material";
import { useQuery } from "@tanstack/react-query";
import { mentionAPI } from "../services/api";

export default function Mentions() {
  const [page, setPage] = useState(1);
  const [sentiment, setSentiment] = useState("");
  const [platform, setPlatform] = useState("");

  const { data: mentionsData = { mentions: [], pagination: {} }, isLoading } =
    useQuery({
      queryKey: ["mentions", page, sentiment, platform],
      queryFn: () =>
        mentionAPI.getAll({
          page,
          limit: 20,
          ...(sentiment && { sentiment }),
          ...(platform && { platform }),
        }),
    });

  const mentions = mentionsData.mentions || [];
  const pagination = mentionsData.pagination || {};

  const getSentimentColor = (label) => {
    if (label === "positive") return "success";
    if (label === "negative") return "error";
    return "default";
  };

  return (
    <Box>
      <Typography variant="h4" component="h1" gutterBottom sx={{ mb: 3 }}>
        Brand Mentions
      </Typography>

      <Box sx={{ display: "flex", gap: 2, mb: 3, flexWrap: "wrap" }}>
        <FormControl sx={{ minWidth: 150 }}>
          <InputLabel>Sentiment</InputLabel>
          <Select
            value={sentiment}
            onChange={(e) => {
              setSentiment(e.target.value);
              setPage(1);
            }}
            label="Sentiment"
          >
            <MenuItem value="">All</MenuItem>
            <MenuItem value="positive">Positive</MenuItem>
            <MenuItem value="negative">Negative</MenuItem>
            <MenuItem value="neutral">Neutral</MenuItem>
          </Select>
        </FormControl>

        <FormControl sx={{ minWidth: 150 }}>
          <InputLabel>Platform</InputLabel>
          <Select
            value={platform}
            onChange={(e) => {
              setPlatform(e.target.value);
              setPage(1);
            }}
            label="Platform"
          >
            <MenuItem value="">All</MenuItem>
            <MenuItem value="twitter">Twitter</MenuItem>
            <MenuItem value="news">News</MenuItem>
            <MenuItem value="blog">Blog</MenuItem>
            <MenuItem value="forum">Forum</MenuItem>
          </Select>
        </FormControl>
      </Box>

      {isLoading ? (
        <CircularProgress />
      ) : mentions.length === 0 ? (
        <Typography color="textSecondary">
          No mentions found. Start tracking brands to see mentions!
        </Typography>
      ) : (
        <>
          <TableContainer component={Paper}>
            <Table>
              <TableHead>
                <TableRow sx={{ backgroundColor: "#f5f5f5" }}>
                  <TableCell>Mention</TableCell>
                  <TableCell>Brand</TableCell>
                  <TableCell>Platform</TableCell>
                  <TableCell>Sentiment</TableCell>
                  <TableCell>Score</TableCell>
                  <TableCell>Date</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {mentions.map((mention) => (
                  <TableRow key={mention._id}>
                    <TableCell sx={{ maxWidth: 300 }}>
                      <Typography variant="body2" noWrap>
                        {mention.content?.substring(0, 100)}...
                      </Typography>
                    </TableCell>
                    <TableCell>{mention.brandId?.name}</TableCell>
                    <TableCell>
                      <Chip label={mention.platform} size="small" />
                    </TableCell>
                    <TableCell>
                      <Chip
                        label={mention.sentiment?.label || "neutral"}
                        color={getSentimentColor(mention.sentiment?.label)}
                        size="small"
                        variant="outlined"
                      />
                    </TableCell>
                    <TableCell>
                      {mention.sentiment?.score?.toFixed(2)}
                    </TableCell>
                    <TableCell>
                      {new Date(mention.publishedAt).toLocaleDateString()}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>

          <Box
            sx={{ display: "flex", justifyContent: "center", gap: 2, mt: 3 }}
          >
            <Button disabled={page === 1} onClick={() => setPage(page - 1)}>
              Previous
            </Button>
            <Typography sx={{ alignSelf: "center" }}>
              Page {page} of {pagination.pages || 1}
            </Typography>
            <Button
              disabled={page >= (pagination.pages || 1)}
              onClick={() => setPage(page + 1)}
            >
              Next
            </Button>
          </Box>
        </>
      )}
    </Box>
  );
}
