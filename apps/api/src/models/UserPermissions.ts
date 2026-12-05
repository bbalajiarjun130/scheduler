import { Schema, model, Types, type InferSchemaType, type Model } from "mongoose";

// General and Social scheduling are open to every approved user by default; the admin can
// switch options off per person. Project access is separate and still has to be granted.
const userPermissionsSchema = new Schema(
  {
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true, unique: true },

    canRequestGeneral: { type: Boolean, default: true },
    canSeeGeneralAvailability: { type: Boolean, default: true },

    canRequestSocial: { type: Boolean, default: true },
    canSeeSocialAvailability: { type: Boolean, default: true },

    canRequestOnline: { type: Boolean, default: true },
    canRequestInPerson: { type: Boolean, default: true },
    // Empty = fall back to the global Settings.availableDurations list; non-empty = restrict to this subset.
    allowedDurations: { type: [Number], default: [] },
  },
  { timestamps: true }
);

export type UserPermissionsDoc = InferSchemaType<typeof userPermissionsSchema> & { _id: Types.ObjectId };
export const UserPermissions: Model<UserPermissionsDoc> = model<UserPermissionsDoc>(
  "UserPermissions",
  userPermissionsSchema
);

export const defaultUserPermissions = {
  canRequestGeneral: true,
  canSeeGeneralAvailability: true,
  canRequestSocial: true,
  canSeeSocialAvailability: true,
  canRequestOnline: true,
  canRequestInPerson: true,
  allowedDurations: [] as number[],
};

export async function getUserPermissions(userId: string | Types.ObjectId): Promise<UserPermissionsDoc | typeof defaultUserPermissions> {
  const doc = await UserPermissions.findOne({ userId });
  return doc ?? defaultUserPermissions;
}
