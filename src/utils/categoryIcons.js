import {
  Church,
  SmilePlus,
  Shield,
  GraduationCap,
  Drama,
  Dumbbell,
  Users,
  Mountain,
  Sprout,
  HeartHandshake,
  Wrench,
  Trees,
  Flag,
  Trophy,
} from "lucide-react";

export const CATEGORY_ICONS = {
  Church,
  SmilePlus,
  Shield,
  GraduationCap,
  Drama,
  Dumbbell,
  Users,
  Mountain,
  Sprout,
  HeartHandshake,
  Wrench,
  Trees,
  Flag,
  Trophy,
};

export const getCategoryIcon = (iconName) => {
  return CATEGORY_ICONS[iconName] || Trophy;
};
