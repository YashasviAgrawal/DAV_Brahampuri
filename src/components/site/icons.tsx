import {
  Building2, BookOpen, Monitor, Projector, Camera, Droplets, Bus, HeartPulse, ShieldCheck, Blocks, Flower2,
  Landmark, Trophy, Music, Palette, FlaskConical, Wind, type LucideIcon,
} from "lucide-react";

const MAP: Record<string, LucideIcon> = {
  Building2, BookOpen, Monitor, Projector, Camera, Droplets, Bus, HeartPulse, ShieldCheck, Blocks, Flower2,
  Landmark, Trophy, Music, Palette, FlaskConical, Wind,
};

export function FacilityIcon({ name, className }: { name: string; className?: string }) {
  const Icon = MAP[name] ?? Building2;
  return <Icon className={className} aria-hidden />;
}
