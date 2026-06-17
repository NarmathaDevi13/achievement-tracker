"use client";

import { useAchievements } from "@/hooks/use-achievements";
import { storage } from "@/lib/storage";
import { useState, useEffect } from "react";
import { UserProfile, AiPortfolioNarratorOutput } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { Printer, Share2, Award, Briefcase, Code, GraduationCap, MapPin, Mail, Globe, FileText, Github, Building } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { AIPortfolioNarratorWidget } from "@/components/ai/narrator-widget";
import Image from "next/image";
import { PlaceHolderImages } from "@/lib/placeholder-images";

export default function PortfolioPage() {
  const { achievements, isLoaded } = useAchievements();
  const [profile, setProfile] = useState<UserProfile>(storage.getProfile());
  const [narration, setNarration] = useState<AiPortfolioNarratorOutput | null>(null);

  useEffect(() => {
    setProfile(storage.getProfile());

    if (typeof window !== "undefined") {
      const savedNarration = localStorage.getItem("credentialflow_narration");
      if (savedNarration) setNarration(JSON.parse(savedNarration));
    }
  }, []);

  const handlePrint = () => window.print();

  const handleSaveNarration = (data: AiPortfolioNarratorOutput) => {
    setNarration(data);
    localStorage.setItem("credentialflow_narration", JSON.stringify(data));
  };

  const openFile = (fileData: any) => {
    if (!fileData || !fileData.data) return;
    const win = window.open();
    if (win) {
      win.document.write(`<iframe src="${fileData.data}" frameborder="0" style="border:0; top:0px; left:0px; bottom:0px; right:0px; width:100%; height:100%;" allowfullscreen></iframe>`);
    }
  };

  const getAchievementsByType = (type: string) => achievements.filter(a => a.type === type);

  const heroImg = PlaceHolderImages.find(i => i.id === "student-hero");
  const avatarImg = PlaceHolderImages.find(i => i.id === "avatar-placeholder");

  if (!isLoaded) return null;

  return (
    <div className="min-h-screen bg-background pb-20">
      <div className="max-w-5xl mx-auto p-4 md:p-8 space-y-8">
        
        <header className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 no-print mb-6">
          <h1 className="text-3xl font-headline font-bold">Your Professional Portfolio</h1>
          <div className="flex gap-2">
            <Button variant="outline" className="glass" onClick={handlePrint}>
              <Printer className="w-4 h-4 mr-2" /> Export PDF
            </Button>
            <Button variant="outline" className="glass">
              <Share2 className="w-4 h-4 mr-2" /> Share Link
            </Button>
          </div>
        </header>

        <AIPortfolioNarratorWidget 
          achievements={achievements} 
          profile={profile} 
          onNarrationSaved={handleSaveNarration}
        />

        <div className="relative bg-white dark:bg-card border shadow-xl rounded-2xl overflow-hidden">
          <div className="h-48 relative">
            <Image 
              src={heroImg?.imageUrl || ""} 
              alt="Hero" 
              fill 
              className="object-cover opacity-80"
              data-ai-hint={heroImg?.imageHint}
            />
            <div className="absolute inset-0 bg-gradient-to-t from-white dark:from-card via-transparent" />
          </div>

          <div className="px-8 pb-12 -mt-16 relative">
            <div className="flex flex-col md:flex-row gap-8 items-start md:items-end mb-12">
              <div className="w-32 h-32 rounded-2xl border-4 border-white dark:border-card overflow-hidden shadow-lg bg-muted relative">
                <Image 
                  src={avatarImg?.imageUrl || ""} 
                  alt={profile.name} 
                  fill 
                  className="object-cover"
                  data-ai-hint={avatarImg?.imageHint}
                />
              </div>
              <div className="flex-1 pb-2">
                <h2 className="text-4xl font-headline font-bold text-foreground">{profile.name}</h2>
                <div className="flex flex-wrap gap-4 mt-2 text-muted-foreground text-sm font-medium">
                  <span className="flex items-center gap-1"><MapPin className="w-4 h-4" /> Professional Profile</span>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
              <div className="lg:col-span-1 space-y-10">
                <section>
                  <h3 className="text-lg font-headline font-bold uppercase tracking-widest text-primary mb-4 border-b pb-2">Professional Summary</h3>
                  <p className="text-muted-foreground leading-relaxed italic">
                    {narration?.personalStatement || profile.bio || "Generate your AI summary to populate this section."}
                  </p>
                </section>

                {getAchievementsByType("project").length > 0 && (
                  <section>
                    <h3 className="text-lg font-headline font-bold uppercase tracking-widest text-primary mb-4 border-b pb-2">Top Projects</h3>
                    <div className="space-y-4">
                      {getAchievementsByType("project").map(a => (
                        <div key={a.id} className="p-3 border rounded-lg hover:bg-muted/30 transition-colors">
                          <p className="text-sm font-bold">{a.data.title}</p>
                          <p className="text-xs text-muted-foreground line-clamp-2 mb-2">{a.data.description}</p>
                          {a.data.githubLink && (
                            <a href={a.data.githubLink} target="_blank" className="text-[10px] text-primary flex items-center gap-1 hover:underline">
                              <Github className="w-2.5 h-2.5" /> Repository
                            </a>
                          )}
                        </div>
                      ))}
                    </div>
                  </section>
                )}

                {getAchievementsByType("coding").length > 0 && (
                  <section>
                    <h3 className="text-lg font-headline font-bold uppercase tracking-widest text-primary mb-4 border-b pb-2">Coding Skills</h3>
                    <div className="space-y-4">
                      {getAchievementsByType("coding").map(a => (
                        <div key={a.id} className="flex items-center justify-between group">
                          <span className="font-semibold text-sm">{a.data.platformName}</span>
                          <span className="text-xs bg-secondary text-secondary-foreground px-2 py-1 rounded font-bold group-hover:bg-primary group-hover:text-primary-foreground transition-colors">
                            {a.data.problemsSolvedRating}
                          </span>
                        </div>
                      ))}
                    </div>
                  </section>
                )}
              </div>

              <div className="lg:col-span-2 space-y-12">
                <section>
                  <div className="flex items-center gap-2 mb-6 border-b pb-2">
                    <Briefcase className="w-6 h-6 text-primary" />
                    <h3 className="text-2xl font-headline font-bold">Experience</h3>
                  </div>
                  <div className="space-y-8">
                    {getAchievementsByType("internship").length === 0 ? (
                      <p className="text-muted-foreground text-sm italic">Add your internships to showcase experience.</p>
                    ) : (
                      getAchievementsByType("internship").map(a => (
                        <div key={a.id} className="relative pl-6 border-l-2 border-primary/20">
                          <div className="absolute w-3 h-3 bg-primary rounded-full -left-[7px] top-2 shadow-[0_0_0_4px_rgba(var(--primary),0.1)]" />
                          <div className="flex justify-between items-start mb-1">
                            <h4 className="text-xl font-bold">{a.data.role}</h4>
                            <span className="text-xs font-bold text-muted-foreground uppercase">{a.data.startDate} - {a.data.endDate}</span>
                          </div>
                          <p className="text-primary font-bold mb-3">{a.data.companyName}</p>
                          <p className="text-sm text-muted-foreground leading-relaxed mb-4">{a.data.description}</p>
                          <div className="flex gap-4">
                            {a.data.offerLetter && (
                              <Button variant="link" size="sm" className="p-0 h-auto text-[10px] no-print" onClick={() => openFile(a.data.offerLetter)}>
                                <Building className="w-3 h-3 mr-1" /> View Offer Letter
                              </Button>
                            )}
                            {a.data.completionCertificate && (
                              <Button variant="link" size="sm" className="p-0 h-auto text-[10px] no-print" onClick={() => openFile(a.data.completionCertificate)}>
                                <FileText className="w-3 h-3 mr-1" /> View Certificate
                              </Button>
                            )}
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </section>

                {getAchievementsByType("course").length > 0 && (
                  <section>
                    <div className="flex items-center gap-2 mb-6 border-b pb-2">
                      <Code className="w-6 h-6 text-primary" />
                      <h3 className="text-2xl font-headline font-bold">Courses & Certifications</h3>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {getAchievementsByType("course").map(a => (
                        <div key={a.id} className="p-4 rounded-xl bg-muted/30 border border-transparent hover:border-primary/20 transition-all">
                          <p className="text-sm font-bold mb-1">{a.data.courseName}</p>
                          <p className="text-xs text-muted-foreground mb-3">{a.data.platformName} • {a.data.completionDate}</p>
                          {a.data.certificateFile && (
                            <Button variant="ghost" size="sm" className="p-0 h-auto text-[10px] no-print" onClick={() => openFile(a.data.certificateFile)}>
                              <FileText className="w-3 h-3 mr-1" /> View Document
                            </Button>
                          )}
                        </div>
                      ))}
                    </div>
                  </section>
                )}
              </div>
            </div>
          </div>

          <div className="bg-primary py-8 px-8 text-white flex flex-col md:flex-row justify-between items-center gap-4">
            <div className="text-center md:text-left">
              <h4 className="font-headline font-bold text-lg">CredentialFlow</h4>
              <p className="text-xs text-white/70">Verified Professional Portfolio</p>
            </div>
            <p className="text-xs text-white/50">Generated on {new Date().toLocaleDateString()}</p>
          </div>
        </div>
      </div>
    </div>
  );
}
