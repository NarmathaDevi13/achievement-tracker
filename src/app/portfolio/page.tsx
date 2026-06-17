"use client";

import { useAchievements } from "@/hooks/use-achievements";
import { useUser, useFirestore, useDoc } from "@/firebase";
import { useMemo, useEffect } from "react";
import { doc } from "firebase/firestore";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { 
  Printer, 
  Share2, 
  Award, 
  Briefcase, 
  Code, 
  FileText, 
  Github, 
  Building,
  LogOut,
  Mail,
  Calendar,
  ExternalLink,
  Globe
} from "lucide-react";

export default function PortfolioPage() {
  const { achievements, isLoaded: achievementsLoaded } = useAchievements();
  const { user, loading: authLoading } = useUser();
  const db = useFirestore();
  const router = useRouter();

  const isLoaded = achievementsLoaded && !authLoading;

  useEffect(() => {
    if (!authLoading && !user) {
      router.push("/login");
    }
  }, [user, authLoading, router]);

  const studentRef = useMemo(() => {
    if (!db || !user) return null;
    return doc(db, "students", user.uid);
  }, [db, user]);

  const { data: profileDoc } = useDoc(studentRef);

  const handlePrint = () => window.print();

  const handleSignOut = () => {
    localStorage.removeItem('student_id');
    localStorage.removeItem('student_name');
    router.push("/login");
    window.dispatchEvent(new Event('storage'));
  };

  const openFile = (fileData: any) => {
    if (!fileData || !fileData.data) return;
    const win = window.open();
    if (win) {
      win.document.write(`<iframe src="${fileData.data}" frameborder="0" style="border:0; top:0px; left:0px; bottom:0px; right:0px; width:100%; height:100%;" allowfullscreen></iframe>`);
    }
  };

  const getAchievementsByType = (type: string) => achievements.filter(a => a.type === type);

  const studentName = profileDoc?.name || user?.displayName || "Student";

  if (!isLoaded || !user) return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-primary"></div>
    </div>
  );

  return (
    <div className="min-h-screen bg-background pb-20">
      <div className="max-w-5xl mx-auto p-4 md:p-8 space-y-8">
        
        <header className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 no-print mb-6">
          <h1 className="text-3xl font-headline font-bold">Your Professional Portfolio</h1>
          <div className="flex gap-2">
            <Button variant="ghost" size="sm" onClick={handleSignOut} className="text-muted-foreground mr-2">
              <LogOut className="w-4 h-4 mr-2" />
              Sign Out
            </Button>
            <Button variant="outline" className="glass" onClick={handlePrint}>
              <Printer className="w-4 h-4 mr-2" /> Export PDF
            </Button>
            <Button variant="outline" className="glass">
              <Share2 className="w-4 h-4 mr-2" /> Share Link
            </Button>
          </div>
        </header>

        <div className="relative bg-white dark:bg-card border shadow-xl rounded-2xl overflow-hidden pt-12">
          <div className="px-8 pb-12 relative">
            <div className="flex flex-col md:flex-row gap-8 items-start md:items-end mb-12 border-b pb-8">
              <div className="flex-1">
                <h2 className="text-5xl font-headline font-bold text-foreground">{studentName}</h2>
                <div className="flex flex-wrap gap-4 mt-4 text-muted-foreground text-sm font-medium">
                  <span className="flex items-center gap-1"><Mail className="w-4 h-4" /> {user.displayName}</span>
                  <span className="flex items-center gap-1"><Award className="w-4 h-4 text-primary" /> Verified Achievement Portfolio</span>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
              <div className="lg:col-span-1 space-y-10">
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

                {(getAchievementsByType("internal_event").length > 0 || getAchievementsByType("external_event").length > 0) && (
                  <section>
                    <h3 className="text-lg font-headline font-bold uppercase tracking-widest text-primary mb-4 border-b pb-2">Events & Participation</h3>
                    <div className="space-y-4">
                      {[...getAchievementsByType("internal_event"), ...getAchievementsByType("external_event")].map(a => (
                        <div key={a.id} className="p-3 border rounded-lg hover:bg-muted/30 transition-colors">
                          <p className="text-sm font-bold">{a.data.eventName}</p>
                          <p className="text-[10px] text-muted-foreground">{a.type === "internal_event" ? "Internal" : "External"} • {a.data.date}</p>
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
                      <p className="text-muted-foreground text-sm italic">No experience records added yet.</p>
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

                {(getAchievementsByType("internal_event").length > 0 || getAchievementsByType("external_event").length > 0) && (
                   <section>
                    <div className="flex items-center gap-2 mb-6 border-b pb-2">
                      <Globe className="w-6 h-6 text-primary" />
                      <h3 className="text-2xl font-headline font-bold">Key Achievements</h3>
                    </div>
                    <div className="space-y-6">
                      {[...getAchievementsByType("internal_event"), ...getAchievementsByType("external_event")].map(a => (
                        <div key={a.id} className="border-l-2 border-primary/20 pl-6 relative">
                          <div className="absolute w-2 h-2 bg-primary/40 rounded-full -left-[5px] top-2" />
                          <div className="flex justify-between items-start mb-1">
                            <h4 className="text-lg font-bold">{a.data.eventName}</h4>
                            <span className="text-xs font-bold text-muted-foreground uppercase">{a.data.date}</span>
                          </div>
                          <p className="text-sm font-semibold text-primary mb-2">
                            {a.type === "internal_event" ? `Department of ${a.data.department}` : a.data.organizationName}
                          </p>
                          <p className="text-sm text-muted-foreground italic mb-2">{a.data.position || "Participant"}</p>
                          <p className="text-sm text-muted-foreground">{a.data.achievement}</p>
                        </div>
                      ))}
                    </div>
                   </section>
                )}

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
                      {getAchievementsByType("certificate").map(a => (
                        <div key={a.id} className="p-4 rounded-xl bg-primary/5 border border-primary/10 hover:border-primary/20 transition-all">
                          <p className="text-sm font-bold mb-1">{a.data.certificateName}</p>
                          <p className="text-xs text-muted-foreground mb-3">{a.data.issuingOrganization} • {a.data.date}</p>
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

          <div className="bg-primary py-8 px-8 text-primary-foreground flex flex-col md:flex-row justify-between items-center gap-4">
            <div className="text-center md:text-left">
              <h4 className="font-headline font-bold text-lg">Achievement Tracker</h4>
              <p className="text-xs opacity-70">Verified Professional Portfolio</p>
            </div>
            <p className="text-xs opacity-50">Generated on {new Date().toLocaleDateString()}</p>
          </div>
        </div>
      </div>
    </div>
  );
}