import express from 'express';
import { ACCOUNT_STATUS, ROLES } from '../config.js';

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

  // Administrator-only endpoints
  router.get('/admin/users', requireAuth, requireRole(ROLES.ADMIN), async (req, res) => {
    const users = await store.listUsers();
    return res.json({ users });
  });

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

  return router;
}
