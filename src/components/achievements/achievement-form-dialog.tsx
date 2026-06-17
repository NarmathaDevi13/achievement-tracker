"use client";

import { useState, useEffect } from "react";
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle, 
  DialogFooter,
  DialogDescription
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { AchievementType } from "@/lib/types";

interface Props {
  type: AchievementType;
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  onSubmit: (data: any) => void;
  initialData?: any;
}

export function AchievementFormDialog({ type, isOpen, onOpenChange, onSubmit, initialData }: Props) {
  const [formData, setFormData] = useState<any>(initialData || {});

  useEffect(() => {
    if (initialData) setFormData(initialData);
    else setFormData({});
  }, [initialData, isOpen]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit(formData);
    onOpenChange(false);
  };

  const renderFields = () => {
    switch (type) {
      case "coding":
        return (
          <>
            <div className="grid gap-2">
              <Label htmlFor="platformName">Platform Name</Label>
              <Input 
                id="platformName" 
                placeholder="e.g. LeetCode" 
                value={formData.platformName || ""} 
                onChange={e => setFormData({...formData, platformName: e.target.value})}
                required
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="problemsSolvedRating">Problems Solved / Rating</Label>
              <Input 
                id="problemsSolvedRating" 
                placeholder="e.g. 200+ Solved" 
                value={formData.problemsSolvedRating || ""} 
                onChange={e => setFormData({...formData, problemsSolvedRating: e.target.value})}
                required
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="profileLink">Profile Link (Optional)</Label>
              <Input 
                id="profileLink" 
                placeholder="https://leetcode.com/username" 
                value={formData.profileLink || ""} 
                onChange={e => setFormData({...formData, profileLink: e.target.value})}
              />
            </div>
          </>
        );
      case "course":
        return (
          <>
            <div className="grid gap-2">
              <Label htmlFor="courseName">Course Name</Label>
              <Input id="courseName" value={formData.courseName || ""} onChange={e => setFormData({...formData, courseName: e.target.value})} required />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="platformName">Platform</Label>
              <Input id="platformName" value={formData.platformName || ""} onChange={e => setFormData({...formData, platformName: e.target.value})} required />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="completionDate">Completion Date</Label>
              <Input id="completionDate" type="date" value={formData.completionDate || ""} onChange={e => setFormData({...formData, completionDate: e.target.value})} required />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="certificateLink">Certificate Link (Optional)</Label>
              <Input id="certificateLink" value={formData.certificateLink || ""} onChange={e => setFormData({...formData, certificateLink: e.target.value})} />
            </div>
          </>
        );
      case "internship":
        return (
          <>
            <div className="grid gap-2">
              <Label htmlFor="companyName">Company Name</Label>
              <Input id="companyName" value={formData.companyName || ""} onChange={e => setFormData({...formData, companyName: e.target.value})} required />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="role">Role</Label>
              <Input id="role" value={formData.role || ""} onChange={e => setFormData({...formData, role: e.target.value})} required />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="grid gap-2">
                <Label htmlFor="startDate">Start Date</Label>
                <Input id="startDate" type="date" value={formData.startDate || ""} onChange={e => setFormData({...formData, startDate: e.target.value})} required />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="endDate">End Date</Label>
                <Input id="endDate" type="date" value={formData.endDate || ""} onChange={e => setFormData({...formData, endDate: e.target.value})} required />
              </div>
            </div>
            <div className="grid gap-2">
              <Label htmlFor="description">Description</Label>
              <Textarea id="description" value={formData.description || ""} onChange={e => setFormData({...formData, description: e.target.value})} required />
            </div>
          </>
        );
      case "internal_event":
      case "external_event":
        const isExternal = type === "external_event";
        return (
          <>
            <div className="grid gap-2">
              <Label htmlFor="eventName">Event Name</Label>
              <Input id="eventName" value={formData.eventName || ""} onChange={e => setFormData({...formData, eventName: e.target.value})} required />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="orgDep">{isExternal ? "Organization/College" : "Department"}</Label>
              <Input id="orgDep" value={formData[isExternal ? "organizationName" : "department"] || ""} onChange={e => setFormData({...formData, [isExternal ? "organizationName" : "department"]: e.target.value})} required />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="date">Date</Label>
              <Input id="date" type="date" value={formData.date || ""} onChange={e => setFormData({...formData, date: e.target.value})} required />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="position">Position (Optional)</Label>
              <Input id="position" value={formData.position || ""} onChange={e => setFormData({...formData, position: e.target.value})} />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="achievement">Achievement/Contribution</Label>
              <Textarea id="achievement" value={formData.achievement || ""} onChange={e => setFormData({...formData, achievement: e.target.value})} required />
            </div>
          </>
        );
      case "certificate":
        return (
          <>
            <div className="grid gap-2">
              <Label htmlFor="certificateName">Certificate Name</Label>
              <Input id="certificateName" value={formData.certificateName || ""} onChange={e => setFormData({...formData, certificateName: e.target.value})} required />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="issuingOrganization">Issuing Organization</Label>
              <Input id="issuingOrganization" value={formData.issuingOrganization || ""} onChange={e => setFormData({...formData, issuingOrganization: e.target.value})} required />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="date">Date Issued</Label>
              <Input id="date" type="date" value={formData.date || ""} onChange={e => setFormData({...formData, date: e.target.value})} required />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="certificateUrl">Certificate URL (Optional)</Label>
              <Input id="certificateUrl" value={formData.certificateUrl || ""} onChange={e => setFormData({...formData, certificateUrl: e.target.value})} />
            </div>
          </>
        );
      default:
        return null;
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="font-headline text-2xl">
            {initialData ? "Edit Achievement" : `Add New ${type.split("_").map(s => s.charAt(0).toUpperCase() + s.slice(1)).join(" ")}`}
          </DialogTitle>
          <DialogDescription>
            Fill in the details below to record your accomplishment.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="grid gap-4 py-4">
          {renderFields()}
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
            <Button type="submit">Save Achievement</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
