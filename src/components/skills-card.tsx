import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

interface SkillsCardProps {
  skills: string[];
}

export function SkillsCard({ skills }: SkillsCardProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="font-headline">Skills</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="flex flex-wrap gap-2">
          {skills.map((skill) => (
            <Badge key={skill} variant="secondary" className="font-medium">
              {skill}
            </Badge>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
