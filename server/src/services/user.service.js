import { User } from '../models/User.js';
import { AppError } from '../utils/AppError.js';

export async function updateProfile(user, { campusId, language }) {
  if (campusId) {
    await user.populate('university');
    if (!user.university.campuses.id(campusId)) {
      throw new AppError(400, 'CAMPUS_NOT_FOUND', 'Choose a campus of your university');
    }
    user.campusId = campusId;
  }
  if (language) user.profile.language = language;
  return user.save();
}

export async function getPublicProfile(userId) {
  const user = await User.findById(userId).populate('university', 'name city');
  if (!user) throw new AppError(404, 'USER_NOT_FOUND', 'User not found');
  return {
    id: user.id,
    name: user.name,
    isVerified: user.isVerified,
    university: user.university,
    memberSince: user.createdAt,
  };
}
