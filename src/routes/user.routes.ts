import { Router } from 'express'
import {
  createUser,
  deleteUser,
  getUserById,
  getUsers,
  updateUser,
} from '../controllers/user.controller'
import { USER_ADMIN_ROLES, requireRoles } from '../middleware/role.middleware'

const router = Router()

router.get('/get-users', requireRoles(...USER_ADMIN_ROLES), getUsers)
router.get('/get-user/:id', requireRoles(...USER_ADMIN_ROLES), getUserById)
router.post('/create-user', requireRoles(...USER_ADMIN_ROLES), createUser)
router.put('/update-user/:id', requireRoles(...USER_ADMIN_ROLES), updateUser)
router.delete('/delete-user/:id', requireRoles(...USER_ADMIN_ROLES), deleteUser)

export default router