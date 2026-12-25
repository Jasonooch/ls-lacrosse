'use client';

import { useRouter } from 'next/navigation';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

type Season = {
  id: number;
  year: string;
};

interface SeasonSelectorProps {
  seasons: Season[];
  currentYear: string;
  /** Season pages live at `${basePath}/${year}` */
  basePath: string;
}

export default function SeasonSelector({ seasons, currentYear, basePath }: SeasonSelectorProps) {
  const router = useRouter();

  const handleSeasonChange = (year: string) => {
    router.push(`${basePath}/${encodeURIComponent(year)}`);
  };

  return (
    <Select value={currentYear} onValueChange={handleSeasonChange}>
      <SelectTrigger className="w-[180px]">
        <SelectValue placeholder="Select season" />
      </SelectTrigger>
      <SelectContent>
        {seasons.map((season) => (
          <SelectItem key={season.id} value={season.year}>
            {season.year} Season
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}