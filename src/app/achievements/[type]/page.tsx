"use client";

import { useParams } from "next/navigation";
import { useAchievements } from "@/hooks/use-achievements";
import { AchievementType } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { Plus, Trash2, Edit3, Search, FileText, ExternalLink, Github, Building } from "lucide-react";
import { useState, useMemo, useEffect } from "react";
import { AchievementFormDialog } from "@/components/achievements/achievement-form-dialog";
import { Card, CardContent, CardFooter } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";

export default function AchievementModule() {
  const params = useParams();
  const type = params.type as AchievementType;
  const { achievements, addAchievement, updateAchievement, deleteAchievement, isLoaded } = useAchievements();
  useEffect(() => {
  console.log("Achievements loaded:", isLoaded);
  console.log("Achievements:", achievements);
}, [isLoaded, achievements]);
  
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingAchievement, setEditingAchievement] = useState<any>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");

  const filteredAchievements = useMemo(() => {
    return achievements
      .filter(a => a.type === type)
      .filter(a => {
        const dataStr = JSON.stringify(a.data).toLowerCase();
        return dataStr.includes(searchQuery.toLowerCase());
      });
  }, [achievements, type, searchQuery]);

  if (!isLoaded) return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-primary"></div>
    </div>
  );

  const getTitle = () => {
    return type.split("_").map(s => s.charAt(0).toUpperCase() + s.slice(1)).join(" ");
  };

  const handleEdit = (a: any) => {
    setEditingAchievement(a);
    setIsFormOpen(true);
  };

  const handleFormSubmit = (data: any) => {
  console.log("Form submitted:", data);
  console.log("Achievement type:", type);
  console.log("isLoaded:", isLoaded);

  if (!isLoaded) {
    console.log("❌ User/Auth still loading");
    return;
  }

  if (editingAchievement) {
    console.log("✏️ Updating achievement");
    updateAchievement(editingAchievement.id, data);
  } else {
    console.log("➕ Adding achievement");
    addAchievement(type, data);
  }

  setEditingAchievement(null);
};

  const openFile = (fileData: any) => {
    if (!fileData || !fileData.data) return;
    const win = window.open();
    if (win) {
      win.document.write(`<iframe src="${fileData.data}" frameborder="0" style="border:0; top:0px; left:0px; bottom:0px; right:0px; width:100%; height:100%;" allowfullscreen></iframe>`);
    }
  };

  const renderCardContent = (a: any) => {
    const d = a.data;
    switch (type) {
      case "project":
        return (
          <div className="space-y-2">
            <h3 className="text-xl font-bold">{d.title}</h3>
            <p className="text-sm text-muted-foreground line-clamp-3">{d.description}</p>
            {d.githubLink && (
              <a href={d.githubLink} target="_blank" className="flex items-center text-xs text-primary hover:underline mt-2">
                <Github className="w-3 h-3 mr-1" /> View Repository
              </a>
            )}
          </div>
        );
      case "coding":
        return (
          <div className="space-y-2">
            <p className="text-2xl font-headline font-bold">{d.platformName}</p>
            <div className="inline-block px-2 py-1 bg-primary/10 text-primary-foreground rounded text-sm font-semibold">
              {d.problemsSolvedRating}
            </div>
            {d.profileLink && (
              <a href={d.profileLink} target="_blank" className="flex items-center text-xs text-primary hover:underline mt-2">
                <ExternalLink className="w-3 h-3 mr-1" /> View Profile
              </a>
            )}
          </div>
        );
      case "course":
        return (
          <div className="space-y-2">
            <p className="text-lg font-bold">{d.courseName}</p>
            <p className="text-sm text-muted-foreground">{d.platformName} • {d.completionDate}</p>
            {d.certificateFile && (
              <Button 
                variant="outline" 
                size="sm" 
                className="mt-2 w-full h-8 text-xs flex items-center justify-center gap-2"
                onClick={() => openFile(d.certificateFile)}
              >
                <FileText className="w-3 h-3" /> View Certificate
              </Button>
            )}
          </div>
        );
      case "internship":
        return (
          <div className="space-y-3">
            <div className="flex justify-between items-start">
              <h3 className="text-xl font-bold">{d.role}</h3>
              <span className="text-xs bg-primary/10 text-primary-foreground px-2 py-1 rounded">
                {d.startDate} - {d.endDate}
              </span>
            </div>
            <p className="font-semibold text-primary">{d.companyName}</p>
            <p className="text-sm text-muted-foreground line-clamp-3">{d.description}</p>
            <div className="flex gap-2 mt-3">
              {d.offerLetter && (
                <Button variant="outline" size="sm" className="flex-1 text-[10px]" onClick={() => openFile(d.offerLetter)}>
                  <Building className="w-3 h-3 mr-1" /> Offer Letter
                </Button>
              )}
              {d.completionCertificate && (
                <Button variant="outline" size="sm" className="flex-1 text-[10px]" onClick={() => openFile(d.completionCertificate)}>
                  <FileText className="w-3 h-3 mr-1" /> Certificate
                </Button>
              )}
            </div>
          </div>
        );
      case "internal_event":
      case "external_event":
        return (
          <div className="space-y-3">
            <h3 className="text-lg font-bold">{d.eventName}</h3>
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <span className="font-semibold">{type === "external_event" ? d.organizationName : d.department}</span>
              <span>•</span>
              <span>{d.date}</span>
            </div>
            {d.position && <p className="text-xs italic text-accent font-medium">{d.position}</p>}
            <p className="text-sm border-l-2 border-primary/20 pl-3">{d.achievement}</p>
          </div>
        );
      case "certificate":
        return (
          <div className="space-y-2">
            <h3 className="text-lg font-bold">{d.certificateName}</h3>
            <p className="text-sm font-medium text-primary">{d.issuingOrganization}</p>
            <p className="text-xs text-muted-foreground">Issued: {d.date}</p>
            {d.certificateFile && (
              <Button 
                variant="outline" 
                size="sm" 
                className="mt-4 w-full h-8 text-xs flex items-center justify-center gap-2"
                onClick={() => openFile(d.certificateFile)}
              >
                <FileText className="w-3 h-3" /> View Document
              </Button>
            )}
          </div>
        );
      default: return null;
    }
  };

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-8">
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-4xl font-headline font-bold">{getTitle()}</h1>
          <p className="text-muted-foreground">Manage your {getTitle().toLowerCase()} achievements here.</p>
        </div>
        <Button onClick={() => { setEditingAchievement(null); setIsFormOpen(true); }}>
          <Plus className="w-4 h-4 mr-2" />
          Add {getTitle()}
        </Button>
      </header>

      <div className="flex flex-col md:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground w-4 h-4" />
          <Input 
            className="pl-10 glass" 
            placeholder={`Search ${getTitle().toLowerCase()}...`} 
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
      </div>

      {filteredAchievements.length === 0 ? (
        <Card className="border-dashed bg-transparent flex flex-col items-center justify-center py-20">
          <p className="text-muted-foreground mb-4">No records found.</p>
          <Button variant="outline" onClick={() => { setEditingAchievement(null); setIsFormOpen(true); }}>
            Add something new
          </Button>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredAchievements.map((a) => (
            <Card key={a.id} className="group hover:shadow-lg transition-all border-none shadow-sm glass flex flex-col">
              <CardContent className="pt-6 flex-1">
                {renderCardContent(a)}
              </CardContent>
              <CardFooter className="border-t pt-4 flex justify-end gap-2">
                <Button variant="ghost" size="sm" onClick={() => handleEdit(a)}>
                  <Edit3 className="w-4 h-4 mr-1" /> Edit
                </Button>
                <Button variant="ghost" size="sm" className="text-destructive hover:text-destructive" onClick={() => setDeleteId(a.id)}>
                  <Trash2 className="w-4 h-4 mr-1" /> Delete
                </Button>
              </CardFooter>
            </Card>
          ))}
        </div>
      )}

      <AchievementFormDialog 
        type={type}
        isOpen={isFormOpen}
        onOpenChange={setIsFormOpen}
        onSubmit={handleFormSubmit}
        initialData={editingAchievement?.data}
      />

      <AlertDialog open={!!deleteId} onOpenChange={() => setDeleteId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
            <AlertDialogDescription>
              This action cannot be undone. This will permanently delete your entry.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction className="bg-destructive text-destructive-foreground hover:bg-destructive/90" onClick={() => {
              if (deleteId) deleteAchievement(deleteId);
              setDeleteId(null);
            }}>
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}