import express from 'express';
import { ACCOUNT_STATUS, ROLES } from '../config.js';
import {
  DEMO_ACTIVITY,
  DEMO_AI_INSIGHTS,
  DEMO_ANALYTICS_BY_RANGE,
  DEMO_BOATS,
  DEMO_NOTIFICATIONS,
  DEMO_SOS_ALERTS,
} from '../data/demoDataset.js';

const VALID_SOS_STATUSES = new Set(['Active', 'Acknowledged', 'Dispatched', 'Resolved']);

function getBoatsForUser(user, storedBoats) {
  const merged = [...storedBoats, ...DEMO_BOATS];
  if (user.role === ROLES.FISHERMAN) {
    const owned = storedBoats.filter((b) => b.ownerId === user.id);
    if (owned.length > 0) return owned;
    // Provide a personal vessel view based on user's vessel metadata or first demo vessel
    return [
      {
        ...DEMO_BOATS[0],
        name: user.vesselName || DEMO_BOATS[0].name,
        registrationId: user.vesselRegistration || DEMO_BOATS[0].registrationId,
        captain: user.fullName,
        ownerId: user.id,
        dataOrigin: 'demonstration',
      },
    ];
  }
  return merged;
}

function getSosForUser(user, storedSos, userBoats) {
  const merged = [...storedSos, ...DEMO_SOS_ALERTS];
  if (user.role === ROLES.FISHERMAN) {
    const boatIds = new Set(userBoats.map((b) => b.id));
    return merged.filter((s) => s.ownerId === user.id || boatIds.has(s.boatId));
  }
  return merged;
}

export function createProtectedRouter(store, { authMiddleware }) {
  const router = express.Router();
  const { requireAuth, requireRole } = authMiddleware;

  // Accessible to all active authenticated roles: verifies server-side role & permissions
  router.get('/permissions', requireAuth, (req, res) => {
    const { role } = req.auth.user;
    const capabilitiesByRole = {
      [ROLES.FISHERMAN]: [
        'View registered vessel telemetry',
        'View last-received GPS beacon coordinates',
        'View & manage own vessel SOS alerts',
      ],
      [ROLES.OFFICER]: [
        'Monitor fleet vessel positions in sector',
        'Review incoming maritime SOS alerts',
        'Update emergency response dispatch status',
      ],
      [ROLES.ADMIN]: [
        'Approve pending Rescue / Monitoring Officer accounts',
        'Manage users, vessel registrations & permissions',
        'Audit platform security & system activity',
      ],
    };

    return res.json({
      verifiedByServer: true,
      role,
      capabilities: capabilitiesByRole[role] || [],
      checkedAt: new Date().toISOString(),
    });
  });

  // Fisherman / Boat Owner & Admin endpoint
  router.get(
    '/vessel-status',
    requireAuth,
    requireRole(ROLES.FISHERMAN, ROLES.ADMIN),
    (req, res) => {
      return res.json({
        scope: 'vessel_owner',
        vesselName: req.auth.user.vesselName || 'Unassigned Vessel',
        vesselRegistration: req.auth.user.vesselRegistration || 'Pending Registration',
        beaconSignal: 'Nominal',
      });
    }
  );

  // Rescue / Monitoring Officer & Admin endpoint
  router.get(
    '/alerts-queue',
    requireAuth,
    requireRole(ROLES.OFFICER, ROLES.ADMIN),
    (req, res) => {
      return res.json({
        scope: 'rescue_operations',
        activeSectors: ['Arabian Sea Sector 4', 'Coastal Corridor B'],
        authorizedOfficer: req.auth.user.fullName,
      });
    }
  );

  // Main Dashboard Overview (Role-scoped, clearly distinguishes live vs demonstration data)
  router.get('/dashboard', requireAuth, async (req, res) => {
    const user = req.auth.user;
    const range = req.query.range === '30d' || req.query.range === '90d' ? req.query.range : '7d';

    const [storedBoats, storedSos, storedActivity] = await Promise.all([
      store.listBoats(),
      store.listSosEvents(),
      store.listActivity(),
    ]);

    const boats = getBoatsForUser(user, storedBoats);
    const sosAlerts = getSosForUser(user, storedSos, boats);
    const activeSosCount = sosAlerts.filter((s) => s.status !== 'Resolved').length;
    const reportingCount = boats.filter((b) => b.commStatus === 'Online' || b.commStatus === 'Alerting').length;

    const analytics =
      user.role === ROLES.FISHERMAN
        ? null
        : DEMO_ANALYTICS_BY_RANGE[range] || DEMO_ANALYTICS_BY_RANGE['7d'];

    const activity = [...storedActivity, ...DEMO_ACTIVITY].slice(0, 10);

    return res.json({
      isDemonstrationData: true,
      generatedAt: new Date().toISOString(),
      role: user.role,
      summary: {
        registeredBoats: boats.length,
        reportingBoats: reportingCount,
        activeSosAlerts: activeSosCount,
        regionalRiskLevel: activeSosCount > 0 ? 'Elevated (Demo)' : 'Moderate (Demo)',
      },
      boats,
      sosAlerts,
      analytics,
      aiInsights: DEMO_AI_INSIGHTS,
      activity,
    });
  });

  // Boats CRUD (Role-scoped)
  router.get('/boats', requireAuth, async (req, res) => {
    const storedBoats = await store.listBoats();
    const boats = getBoatsForUser(req.auth.user, storedBoats);
    return res.json({ boats, isDemonstrationIncluded: true });
  });

  router.post(
    '/boats',
    requireAuth,
    requireRole(ROLES.FISHERMAN, ROLES.ADMIN),
    async (req, res) => {
      const { name, registrationId, captain, region, lat, lng, deviceModel } = req.body || {};
      if (!name || !registrationId) {
        return res.status(400).json({
          error: 'VALIDATION_ERROR',
          message: 'Vessel name and registration ID are required.',
        });
      }

      const boat = await store.createBoat({
        name,
        registrationId,
        captain: captain || req.auth.user.fullName,
        region: region || 'Mangaluru West Sector',
        lat,
        lng,
        deviceModel: deviceModel || 'BlueBeacon AIS-S2',
        ownerId: req.auth.user.id,
      });

      return res.status(201).json({
        boat,
        message: `Vessel ${boat.name} (${boat.id}) registered.`,
      });
    }
  );

  router.patch(
    '/boats/:id',
    requireAuth,
    requireRole(ROLES.FISHERMAN, ROLES.ADMIN),
    async (req, res) => {
      const storedBoats = await store.listBoats();
      const target = storedBoats.find((b) => b.id === req.params.id);
      if (!target) {
        return res.status(404).json({
          error: 'BOAT_NOT_FOUND',
          message: 'Only live registered vessels can be modified. Demonstration records are read-only.',
        });
      }
      if (req.auth.user.role === ROLES.FISHERMAN && target.ownerId !== req.auth.user.id) {
        return res.status(403).json({
          error: 'FORBIDDEN_OWNER',
          message: 'You can only update your own registered vessel.',
        });
      }

      const updated = await store.updateBoat(req.params.id, req.body || {});
      return res.json({ boat: updated, message: 'Vessel record updated.' });
    }
  );

  // SOS Alerts
  router.get('/sos', requireAuth, async (req, res) => {
    const [storedBoats, storedSos] = await Promise.all([
      store.listBoats(),
      store.listSosEvents(),
    ]);
    const boats = getBoatsForUser(req.auth.user, storedBoats);
    const alerts = getSosForUser(req.auth.user, storedSos, boats);
    return res.json({ alerts, isDemonstrationIncluded: true });
  });

  router.post('/sos', requireAuth, async (req, res) => {
    const { boatId, reason, priority = 'Critical' } = req.body || {};
    const storedBoats = await store.listBoats();
    const userBoats = getBoatsForUser(req.auth.user, storedBoats);

    const matchedBoat = userBoats.find((b) => b.id === boatId) || userBoats[0];
    if (!matchedBoat) {
      return res.status(400).json({
        error: 'BOAT_REQUIRED',
        message: 'Register or select a valid vessel before raising an SOS alert.',
      });
    }

    if (
      req.auth.user.role === ROLES.FISHERMAN &&
      matchedBoat.ownerId &&
      matchedBoat.ownerId !== req.auth.user.id
    ) {
      return res.status(403).json({
        error: 'FORBIDDEN_BOAT',
        message: 'You can only trigger SOS alerts for your own vessel.',
      });
    }

    const created = await store.createSosEvent({
      boatId: matchedBoat.id,
      boatName: matchedBoat.name,
      region: matchedBoat.region,
      lat: matchedBoat.lat,
      lng: matchedBoat.lng,
      priority: ['Critical', 'High', 'Medium'].includes(priority) ? priority : 'Critical',
      reason: reason || 'Manual vessel SOS distress activation',
      ownerId: req.auth.user.id,
    });

    return res.status(201).json({
      alert: created,
      message: `SOS alert ${created.id} logged for ${created.boatName}.`,
    });
  });

  // Only Rescue Officers and Administrators can update SOS response status
  router.patch(
    '/sos/:id/status',
    requireAuth,
    requireRole(ROLES.OFFICER, ROLES.ADMIN),
    async (req, res) => {
      const { status, assignedOfficer, notes } = req.body || {};
      if (!VALID_SOS_STATUSES.has(status)) {
        return res.status(400).json({
          error: 'VALIDATION_ERROR',
          message: 'Status must be Active, Acknowledged, Dispatched, or Resolved.',
        });
      }

      const storedSos = await store.listSosEvents();
      const existingStored = storedSos.find((s) => s.id === req.params.id);

      if (existingStored) {
        const updated = await store.updateSosStatus(req.params.id, {
          status,
          assignedOfficer: assignedOfficer ?? req.auth.user.fullName,
          notes,
          actorName: req.auth.user.fullName,
        });
        return res.json({ alert: updated, message: `Alert ${updated.id} updated to ${status}.` });
      }

      // If updating a demonstration alert, record status overlay cleanly as a new stored response record
      const demoMatch = DEMO_SOS_ALERTS.find((d) => d.id === req.params.id);
      if (!demoMatch) {
        return res.status(404).json({
          error: 'SOS_NOT_FOUND',
          message: 'Requested SOS alert record was not found.',
        });
      }

      return res.json({
        alert: {
          ...demoMatch,
          status,
          assignedOfficer: assignedOfficer ?? req.auth.user.fullName,
          notes: notes ?? demoMatch.notes,
          updatedAt: new Date().toISOString(),
        },
        message: `Demonstration alert ${demoMatch.id} response status updated to ${status}.`,
      });
    }
  );

  // Regional Risk Analytics (Officer & Admin only)
  router.get(
    '/analytics',
    requireAuth,
    requireRole(ROLES.OFFICER, ROLES.ADMIN),
    (req, res) => {
      const range = req.query.range === '30d' || req.query.range === '90d' ? req.query.range : '7d';
      return res.json({
        isDemonstrationData: true,
        range,
        ...(DEMO_ANALYTICS_BY_RANGE[range] || DEMO_ANALYTICS_BY_RANGE['7d']),
      });
    }
  );

  // Explainable AI Risk Insights (All authenticated roles, decision-support disclaimer enforced)
  router.get('/ai-insights', requireAuth, (_req, res) => {
    return res.json(DEMO_AI_INSIGHTS);
  });

  // Notifications
  router.get('/notifications', requireAuth, async (req, res) => {
    const readIds = new Set(await store.getReadNotificationIds(req.auth.user.id));
    const notifications = DEMO_NOTIFICATIONS.filter((n) =>
      n.roles.includes(req.auth.user.role)
    ).map((n) => ({
      ...n,
      read: readIds.has(n.id),
    }));

    return res.json({
      notifications,
      unreadCount: notifications.filter((n) => !n.read).length,
    });
  });

  router.post('/notifications/read', requireAuth, async (req, res) => {
    const { ids } = req.body || {};
    const validIds = Array.isArray(ids) ? ids.filter((id) => typeof id === 'string') : [];
    const readIds = await store.markNotificationsRead(req.auth.user.id, validIds);
    return res.json({ readIds });
  });

  // Feedback & Reports
  router.get('/feedback', requireAuth, async (req, res) => {
    const isAdminOrOfficer =
      req.auth.user.role === ROLES.ADMIN || req.auth.user.role === ROLES.OFFICER;
    const reports = await store.listFeedback(isAdminOrOfficer ? null : req.auth.user.id);
    return res.json({ reports });
  });

  router.post('/feedback', requireAuth, async (req, res) => {
    const { category = 'Issue Report', subject, description } = req.body || {};
    if (!subject || !description || String(subject).trim().length < 3) {
      return res.status(400).json({
        error: 'VALIDATION_ERROR',
        message: 'Subject and description are required.',
      });
    }

    const report = await store.createFeedback({
      userId: req.auth.user.id,
      authorName: req.auth.user.fullName,
      authorRole: req.auth.user.role,
      category,
      subject,
      description,
    });

    return res.status(201).json({
      report,
      message: `Report ${report.id} submitted successfully.`,
    });
  });

  router.delete('/feedback/:id', requireAuth, async (req, res) => {
    const existing = await store.findFeedbackById(req.params.id);
    if (!existing) {
      return res.status(404).json({
        error: 'FEEDBACK_NOT_FOUND',
        message: 'Requested report was not found.',
      });
    }

    const isAdminOrOfficer =
      req.auth.user.role === ROLES.ADMIN || req.auth.user.role === ROLES.OFFICER;
    if (existing.userId !== req.auth.user.id && !isAdminOrOfficer) {
      return res.status(403).json({
        error: 'FORBIDDEN',
        message: 'You do not have permission to delete this report.',
      });
    }

    await store.deleteFeedback(existing.id, req.auth.user.fullName);
    return res.json({
      deletedId: existing.id,
      message: `Report ${existing.id} deleted.`,
    });
  });

  // Profile & User Settings
  router.patch('/profile', requireAuth, async (req, res) => {
    const { fullName, vesselName, vesselRegistration, preferences } = req.body || {};
    const updatedUser = await store.updateUserProfile(req.auth.user.id, {
      fullName,
      vesselName,
      vesselRegistration,
      preferences,
    });
    return res.json({
      user: updatedUser,
      message: 'Profile & notification preferences saved.',
    });
  });

  // Administrator-only endpoints
  router.get('/admin/users', requireAuth, requireRole(ROLES.ADMIN), async (req, res) => {
    const users = await store.listUsers();
    return res.json({ users });
  });

  router.patch(
    '/admin/users/:id',
    requireAuth,
    requireRole(ROLES.ADMIN),
    async (req, res) => {
      const { role, status } = req.body || {};
      const target = await store.findUserById(req.params.id);
      if (!target) {
        return res.status(404).json({
          error: 'USER_NOT_FOUND',
          message: 'Target user not found.',
        });
      }

      if (target.id === req.auth.user.id && role && role !== ROLES.ADMIN) {
        return res.status(400).json({
          error: 'SELF_DEMOTION_BLOCKED',
          message: 'Administrators cannot revoke their own Administrator role.',
        });
      }

      const updated = await store.updateUserRoleAndStatus(req.params.id, {
        role,
        status,
        actorName: req.auth.user.fullName,
      });

      return res.json({
        user: updated,
        message: `Permissions updated for ${updated.fullName}.`,
      });
    }
  );

  router.post(
    '/admin/approve-officer',
    requireAuth,
    requireRole(ROLES.ADMIN),
    async (req, res) => {
      const { userId } = req.body || {};
      if (!userId || typeof userId !== 'string') {
        return res.status(400).json({
          error: 'VALIDATION_ERROR',
          message: 'userId is required.',
        });
      }

      const target = await store.findUserById(userId);
      if (!target) {
        return res.status(404).json({
          error: 'USER_NOT_FOUND',
          message: 'Requested user account was not found.',
        });
      }

      if (target.role !== ROLES.OFFICER) {
        return res.status(400).json({
          error: 'INVALID_TARGET_ROLE',
          message: 'Only Rescue / Monitoring Officer accounts require officer approval.',
        });
      }

      const updated = await store.updateUserStatus(userId, ACCOUNT_STATUS.ACTIVE);
      return res.json({
        user: updated,
        message: `${updated.fullName} has been approved as a Rescue / Monitoring Officer.`,
      });
    }
  );

  router.get('/admin/settings', requireAuth, requireRole(ROLES.ADMIN), async (_req, res) => {
    const settings = await store.getPlatformSettings();
    return res.json({ settings });
  });

  router.patch('/admin/settings', requireAuth, requireRole(ROLES.ADMIN), async (req, res) => {
    const settings = await store.updatePlatformSettings(req.body || {});
    return res.json({
      settings,
      message: 'Platform telemetry & alert settings updated.',
    });
  });

  return router;
}
