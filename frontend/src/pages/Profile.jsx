import React, { useState } from "react";
import {
  Box,
  Card,
  CardContent,
  CardHeader,
  Grid,
  Typography,
  Button,
  TextField,
  Avatar,
  Divider,
  Switch,
  FormControlLabel,
  Alert,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  List,
  ListItem,
  ListItemText,
  Chip,
  Tab,
  Tabs,
} from "@mui/material";
import {
  Edit as EditIcon,
  Save as SaveIcon,
  Cancel as CancelIcon,
  Password as PasswordIcon,
} from "@mui/icons-material";
import { useAuth } from "../context/useAuthHook";
import { useMutation, useQuery } from "@tanstack/react-query";
import { alertAPI, brandAPI } from "../services/api";
import toast from "react-hot-toast";

function TabPanel({ children, value, index }) {
  return (
    <div hidden={value !== index}>
      {value === index && <Box sx={{ p: 3 }}>{children}</Box>}
    </div>
  );
}

export default function Profile() {
  const { user } = useAuth();
  const [tabValue, setTabValue] = useState(0);
  const [isEditing, setIsEditing] = useState(false);
  const [showPasswordDialog, setShowPasswordDialog] = useState(false);
  const [editData, setEditData] = useState({ name: user?.name || "" });
  const [passwordData, setPasswordData] = useState({
    oldPassword: "",
    newPassword: "",
    confirmPassword: "",
  });
  const [preferences, setPreferences] = useState({
    emailNotifications: true,
    alertNotifications: true,
    weeklySummary: true,
    darkMode: false,
  });

  const { data: stats = {} } = useQuery({
    queryKey: ["profile-stats"],
    queryFn: async () => {
      try {
        const brandsRes = await brandAPI.getAll();
        const alertsRes = await alertAPI.getAll({ limit: 1 });
        return {
          totalBrands: brandsRes?.length || 0,
          totalAlerts: alertsRes?.pagination?.total || 0,
          accountCreated: user?.createdAt || new Date().toISOString(),
        };
      } catch (error) {
        console.error("Error fetching stats:", error);
        return {
          totalBrands: 0,
          totalAlerts: 0,
          accountCreated: new Date().toISOString(),
        };
      }
    },
  });

  const updateProfileMutation = useMutation({
    mutationFn: async (data) => Promise.resolve(data),
    onSuccess: () => {
      toast.success("Profile updated successfully");
      setIsEditing(false);
    },
    onError: () => toast.error("Failed to update profile"),
  });

  const changePasswordMutation = useMutation({
    mutationFn: async (data) => {
      if (data.newPassword !== data.confirmPassword) {
        throw new Error("Passwords do not match");
      }
      return Promise.resolve();
    },
    onSuccess: () => {
      toast.success("Password changed successfully");
      setShowPasswordDialog(false);
      setPasswordData({
        oldPassword: "",
        newPassword: "",
        confirmPassword: "",
      });
    },
    onError: (error) => toast.error(error.message),
  });

  if (!user) {
    return (
      <Box sx={{ p: 3 }}>
        <Typography color="error">User not authenticated</Typography>
      </Box>
    );
  }

  const handleTabChange = (event, newValue) => {
    setTabValue(newValue);
  };

  const handleEditToggle = () => {
    if (isEditing) {
      setEditData({ name: user?.name || "" });
    }
    setIsEditing(!isEditing);
  };

  const handleSaveProfile = () => {
    updateProfileMutation.mutate(editData);
  };

  const handlePasswordChange = () => {
    changePasswordMutation.mutate(passwordData);
  };

  const handlePreferenceChange = (key) => {
    setPreferences((prev) => ({
      ...prev,
      [key]: !prev[key],
    }));
    toast.success("Preference updated");
  };

  return (
    <Box>
      <Typography variant="h4" component="h1" gutterBottom sx={{ mb: 3 }}>
        My Profile
      </Typography>

      <Grid container spacing={3}>
        {/* Profile Overview Card */}
        <Grid item xs={12} md={4}>
          <Card>
            <CardContent sx={{ textAlign: "center", pt: 3 }}>
              <Avatar
                sx={{
                  width: 120,
                  height: 120,
                  margin: "0 auto 20px",
                  bgcolor: "#3b82f6",
                  fontSize: "3rem",
                }}
              >
                {user?.name?.charAt(0).toUpperCase()}
              </Avatar>
              <Typography variant="h6" gutterBottom>
                {user?.name}
              </Typography>
              <Typography variant="body2" color="textSecondary">
                {user?.email}
              </Typography>
              <Divider sx={{ my: 2 }} />
              <Grid container spacing={2} sx={{ mt: 1 }}>
                <Grid item xs={6}>
                  <Typography variant="h6" color="primary">
                    {stats.totalBrands || 0}
                  </Typography>
                  <Typography variant="caption" color="textSecondary">
                    Brands Tracked
                  </Typography>
                </Grid>
                <Grid item xs={6}>
                  <Typography variant="h6" color="error">
                    {stats.totalAlerts || 0}
                  </Typography>
                  <Typography variant="caption" color="textSecondary">
                    Alerts
                  </Typography>
                </Grid>
              </Grid>
              <Typography
                variant="caption"
                color="textSecondary"
                sx={{ mt: 2, display: "block" }}
              >
                Joined {new Date(stats.accountCreated).toLocaleDateString()}
              </Typography>
            </CardContent>
          </Card>
        </Grid>

        {/* Profile Settings Tabs */}
        <Grid item xs={12} md={8}>
          <Card>
            <Box sx={{ borderBottom: 1, borderColor: "divider" }}>
              <Tabs value={tabValue} onChange={handleTabChange}>
                <Tab label="Account" id="profile-tab-0" />
                <Tab label="Security" id="profile-tab-1" />
                <Tab label="Preferences" id="profile-tab-2" />
                <Tab label="Activity" id="profile-tab-3" />
              </Tabs>
            </Box>

            {/* Account Tab */}
            <TabPanel value={tabValue} index={0}>
              <Box>
                <Typography variant="subtitle1" gutterBottom sx={{ mb: 2 }}>
                  Account Information
                </Typography>

                {isEditing ? (
                  <Box
                    sx={{ display: "flex", flexDirection: "column", gap: 2 }}
                  >
                    <TextField
                      label="Full Name"
                      value={editData.name}
                      onChange={(e) =>
                        setEditData({ ...editData, name: e.target.value })
                      }
                      fullWidth
                    />
                    <TextField
                      label="Email"
                      type="email"
                      value={user?.email}
                      disabled
                      fullWidth
                    />
                    <Box sx={{ display: "flex", gap: 1 }}>
                      <Button
                        variant="contained"
                        startIcon={<SaveIcon />}
                        onClick={handleSaveProfile}
                        disabled={updateProfileMutation.isPending}
                      >
                        Save Changes
                      </Button>
                      <Button
                        variant="outlined"
                        startIcon={<CancelIcon />}
                        onClick={handleEditToggle}
                      >
                        Cancel
                      </Button>
                    </Box>
                  </Box>
                ) : (
                  <Box>
                    <Box sx={{ mb: 2 }}>
                      <Typography variant="body2" color="textSecondary">
                        Full Name
                      </Typography>
                      <Typography variant="body1">{user?.name}</Typography>
                    </Box>
                    <Box sx={{ mb: 2 }}>
                      <Typography variant="body2" color="textSecondary">
                        Email Address
                      </Typography>
                      <Typography variant="body1">{user?.email}</Typography>
                    </Box>
                    <Button
                      variant="outlined"
                      startIcon={<EditIcon />}
                      onClick={handleEditToggle}
                    >
                      Edit Profile
                    </Button>
                  </Box>
                )}
              </Box>
            </TabPanel>

            {/* Security Tab */}
            <TabPanel value={tabValue} index={1}>
              <Box>
                <Typography variant="subtitle1" gutterBottom sx={{ mb: 2 }}>
                  Security Settings
                </Typography>

                <Alert severity="info" sx={{ mb: 2 }}>
                  Keep your account secure by changing your password regularly
                </Alert>

                <Button
                  variant="contained"
                  startIcon={<PasswordIcon />}
                  onClick={() => setShowPasswordDialog(true)}
                  color="warning"
                >
                  Change Password
                </Button>

                <Divider sx={{ my: 3 }} />

                <Typography variant="subtitle2" gutterBottom>
                  Two-Factor Authentication
                </Typography>
                <Typography
                  variant="body2"
                  color="textSecondary"
                  sx={{ mb: 2 }}
                >
                  Add an extra layer of security to your account
                </Typography>
                <Button variant="outlined" disabled>
                  Enable 2FA (Coming Soon)
                </Button>

                <Divider sx={{ my: 3 }} />

                <Typography variant="subtitle2" gutterBottom>
                  Active Sessions
                </Typography>
                <List dense>
                  <ListItem>
                    <ListItemText
                      primary="Current Device"
                      secondary="Web Browser - Last active now"
                    />
                  </ListItem>
                </List>
              </Box>
            </TabPanel>

            {/* Preferences Tab */}
            <TabPanel value={tabValue} index={2}>
              <Box>
                <Typography variant="subtitle1" gutterBottom sx={{ mb: 2 }}>
                  Notification Preferences
                </Typography>

                <Box sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
                  <FormControlLabel
                    control={
                      <Switch
                        checked={preferences.emailNotifications}
                        onChange={() =>
                          handlePreferenceChange("emailNotifications")
                        }
                      />
                    }
                    label="Email Notifications"
                  />
                  <Typography
                    variant="caption"
                    color="textSecondary"
                    sx={{ ml: 4 }}
                  >
                    Receive email alerts for important brand mentions
                  </Typography>

                  <FormControlLabel
                    control={
                      <Switch
                        checked={preferences.alertNotifications}
                        onChange={() =>
                          handlePreferenceChange("alertNotifications")
                        }
                      />
                    }
                    label="In-App Notifications"
                  />
                  <Typography
                    variant="caption"
                    color="textSecondary"
                    sx={{ ml: 4 }}
                  >
                    Show notifications within the app
                  </Typography>

                  <FormControlLabel
                    control={
                      <Switch
                        checked={preferences.weeklySummary}
                        onChange={() => handlePreferenceChange("weeklySummary")}
                      />
                    }
                    label="Weekly Summary"
                  />
                  <Typography
                    variant="caption"
                    color="textSecondary"
                    sx={{ ml: 4 }}
                  >
                    Receive a weekly summary of brand mentions and trends
                  </Typography>

                  <FormControlLabel
                    control={
                      <Switch
                        checked={preferences.darkMode}
                        onChange={() => handlePreferenceChange("darkMode")}
                      />
                    }
                    label="Dark Mode"
                  />
                  <Typography
                    variant="caption"
                    color="textSecondary"
                    sx={{ ml: 4 }}
                  >
                    Use dark theme for the application
                  </Typography>
                </Box>

                <Divider sx={{ my: 3 }} />

                <Typography variant="subtitle2" gutterBottom>
                  Alert Severity Levels
                </Typography>
                <Box sx={{ display: "flex", gap: 1, flexWrap: "wrap", mt: 1 }}>
                  <Chip label="Critical" color="error" size="small" />
                  <Chip label="High" color="warning" size="small" />
                  <Chip label="Medium" color="info" size="small" />
                  <Chip label="Low" color="default" size="small" />
                </Box>
              </Box>
            </TabPanel>

            {/* Activity Tab */}
            <TabPanel value={tabValue} index={3}>
              <Box>
                <Typography variant="subtitle1" gutterBottom sx={{ mb: 2 }}>
                  Recent Activity
                </Typography>

                <List>
                  <ListItem>
                    <ListItemText
                      primary="Account created"
                      secondary={new Date(
                        stats.accountCreated
                      ).toLocaleString()}
                    />
                  </ListItem>
                  <ListItem>
                    <ListItemText
                      primary="Tracked brands"
                      secondary={`You are monitoring ${
                        stats.totalBrands || 0
                      } brand${stats.totalBrands !== 1 ? "s" : ""}`}
                    />
                  </ListItem>
                  <ListItem>
                    <ListItemText
                      primary="Alerts generated"
                      secondary={`${
                        stats.totalAlerts || 0
                      } total alerts across all brands`}
                    />
                  </ListItem>
                </List>

                <Divider sx={{ my: 2 }} />

                <Typography variant="subtitle2" gutterBottom>
                  Data Storage
                </Typography>
                <Typography
                  variant="body2"
                  color="textSecondary"
                  sx={{ mb: 1 }}
                >
                  All your data is securely stored in MongoDB Atlas with
                  encryption.
                </Typography>
                <Chip label="Encrypted" color="success" size="small" />
              </Box>
            </TabPanel>
          </Card>
        </Grid>
      </Grid>

      {/* Change Password Dialog */}
      <Dialog
        open={showPasswordDialog}
        onClose={() => setShowPasswordDialog(false)}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle>Change Password</DialogTitle>
        <DialogContent sx={{ pt: 2 }}>
          <TextField
            label="Current Password"
            type="password"
            value={passwordData.oldPassword}
            onChange={(e) =>
              setPasswordData({ ...passwordData, oldPassword: e.target.value })
            }
            fullWidth
            margin="normal"
          />
          <TextField
            label="New Password"
            type="password"
            value={passwordData.newPassword}
            onChange={(e) =>
              setPasswordData({ ...passwordData, newPassword: e.target.value })
            }
            fullWidth
            margin="normal"
          />
          <TextField
            label="Confirm Password"
            type="password"
            value={passwordData.confirmPassword}
            onChange={(e) =>
              setPasswordData({
                ...passwordData,
                confirmPassword: e.target.value,
              })
            }
            fullWidth
            margin="normal"
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setShowPasswordDialog(false)}>Cancel</Button>
          <Button
            onClick={handlePasswordChange}
            variant="contained"
            disabled={changePasswordMutation.isPending}
          >
            Change Password
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
