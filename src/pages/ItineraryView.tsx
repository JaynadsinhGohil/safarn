import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useTrip } from '@/context/TripContext';
import { PageContainer } from '@/components/layout/PageContainer';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { MapPin, Calendar, Users, IndianRupee, Clock, Edit3, Download, Printer, Share2, Copy } from 'lucide-react';
import { format, parseISO } from 'date-fns';
import { formatDurationSummary, formatNights } from '@/lib/dateUtils';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { useToast } from '@/hooks/use-toast';

export function ItineraryView() {
  const { id } = useParams<{ id: string }>();
  const { activeTrip, setActiveTrip, loading, updateTripPrivacy } = useTrip();
  const [shareOpen, setShareOpen] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    if (id && (!activeTrip || activeTrip.id !== id)) {
      setActiveTrip(id);
    }
  }, [id, activeTrip, setActiveTrip]);

  if (loading || !activeTrip) {
    return (
      <div className="flex-1 flex items-center justify-center min-h-[60vh]">
        <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  const triggerPrintDossier = (showPdfTip = false) => {
    const prevTitle = document.title;
    document.title = `Safarn - ${activeTrip.name}`;
    if (showPdfTip) {
      toast({
        title: 'Preparing Print / PDF Dossier',
        description: 'Choose "Save as PDF" as the destination in your print dialog.',
      });
    }
    requestAnimationFrame(() => {
      window.print();
      window.setTimeout(() => {
        document.title = prevTitle;
      }, 400);
    });
  };

  const handleExportPDF = () => {
    triggerPrintDossier(true);
  };

  const handlePrint = () => {
    triggerPrintDossier(false);
  };

  return (
    <div className="flex flex-col min-h-[calc(100vh-80px)] bg-background pb-20 md:pb-0 print:min-h-0 print:pb-0 print:bg-white print:text-slate-900">
      {/* Print-only Atelier Dossier Header */}
      <div className="hidden print:flex items-center justify-between border-b border-slate-200 pb-4 mb-6">
        <div>
          <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-slate-500">
            Safarn Travel Dossier
          </p>
          <p className="font-heading text-xl font-bold text-slate-900">{activeTrip.name}</p>
        </div>
        <p className="text-xs text-slate-500">
          {format(parseISO(activeTrip.startDate), 'MMM d, yyyy')} – {format(parseISO(activeTrip.endDate), 'MMM d, yyyy')}
        </p>
      </div>
      
      {/* Hero Section */}
      <div className="relative min-h-[300px] md:min-h-[360px] w-full flex items-end overflow-hidden print:min-h-[200px] print:rounded-2xl print:mb-4">
        <img 
          src={activeTrip.coverImage} 
          alt={activeTrip.name} 
          className="absolute inset-0 w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-background via-background/70 to-black/20" />
        
        <PageContainer className="relative z-10 py-6 md:py-8 flex flex-col md:flex-row md:items-end justify-between gap-5">
          <div className="text-foreground min-w-0">
            <span className="text-xs font-semibold px-2.5 py-1 bg-primary/20 text-primary rounded-full capitalize mb-3 inline-block backdrop-blur-md">
              {activeTrip.status}
            </span>
            <h1 className="text-3xl sm:text-4xl md:text-5xl font-heading font-bold mb-3 break-words">{activeTrip.name}</h1>
            <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs sm:text-sm font-medium">
              <span className="flex items-center gap-1.5"><Calendar className="w-4 h-4 text-muted-foreground shrink-0" /> {format(parseISO(activeTrip.startDate), 'MMM d, yyyy')} - {format(parseISO(activeTrip.endDate), 'MMM d, yyyy')}</span>
              <span className="flex items-center gap-1.5"><Users className="w-4 h-4 text-muted-foreground shrink-0" /> {activeTrip.travelers} Traveler{activeTrip.travelers !== 1 ? 's' : ''}</span>
              <span className="flex items-center gap-1.5"><MapPin className="w-4 h-4 text-muted-foreground shrink-0" /> {activeTrip.cities.length} Stop{activeTrip.cities.length !== 1 ? 's' : ''}</span>
            </div>
          </div>
          
          <div className="flex flex-wrap items-center gap-2 print:hidden shrink-0">
            <Button variant="secondary" size="icon" onClick={handlePrint} aria-label="Print itinerary" className="bg-surface/85 backdrop-blur-md shrink-0">
              <Printer className="w-4 h-4" />
            </Button>
            <Button variant="secondary" size="sm" onClick={handleExportPDF} className="bg-surface/85 backdrop-blur-md shrink-0 sm:h-10 sm:px-5">
              <Download className="w-4 h-4 mr-1.5 shrink-0" /> Export PDF
            </Button>
            <Button variant="secondary" size="sm" onClick={() => setShareOpen(true)} className="bg-surface/85 backdrop-blur-md shrink-0 sm:h-10 sm:px-5">
              <Share2 className="w-4 h-4 mr-1.5 shrink-0" /> Share
            </Button>
            <Button asChild size="sm" className="shadow-lg shrink-0 sm:h-10 sm:px-5">
              <Link to={`/trips/${activeTrip.id}/edit`} className="flex items-center">
                <Edit3 className="w-4 h-4 mr-1.5 shrink-0" /> Edit Trip
              </Link>
            </Button>
          </div>
        </PageContainer>
      </div>

      <PageContainer className="py-12">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
          
          {/* Main Timeline */}
          <div className="lg:col-span-2 space-y-12">
            {activeTrip.cities.map((city) => (
              <div key={city.id} id={`city-stop-${city.id}`} className="space-y-8 scroll-mt-24">
                <div className="border-b border-border/40 pb-4">
                  <h2 className="text-3xl font-heading font-bold text-primary">{city.name}</h2>
                  <p className="text-muted-foreground">
                    {formatNights(city.nights)}
                  </p>
                </div>

                <div className="space-y-8">
                  {activeTrip.days.filter(d => d.cityId === city.id).map(day => (
                    <div key={day.id} className="relative pl-0 print:break-inside-avoid">
                      {/* Desktop layout vs Mobile timeline */}
                      <div className="hidden md:block absolute left-[140px] top-0 bottom-0 w-px bg-border/60" />
                      
                      <div className="flex flex-col md:flex-row gap-6">
                        <div className="md:w-[140px] shrink-0 text-left md:text-right md:pr-8 pt-2 relative z-10">
                          <div className="hidden md:block absolute right-[-5px] top-4 w-2.5 h-2.5 rounded-full bg-primary ring-4 ring-background" />
                          <h4 className="font-semibold text-lg">Day {day.dayNumber}</h4>
                          <p className="text-sm text-muted-foreground">{format(parseISO(day.date), 'MMM d, yyyy')}</p>
                        </div>
                        
                        <div className="flex-1 space-y-4">
                          {day.activities.length === 0 ? (
                            <p className="text-sm text-muted-foreground italic py-2">No activities planned yet.</p>
                          ) : (
                            day.activities.map(activity => (
                              <Card key={activity.id} className="border border-border/40 bg-surface/50 shadow-sm hover:shadow-md transition-shadow">
                                <CardContent className="p-4 flex gap-4">
                                  <div className="hidden sm:flex w-16 text-sm font-medium text-muted-foreground pt-0.5">
                                    {activity.time || 'Anytime'}
                                  </div>
                                  <div className="flex-1 min-w-0">
                                    {activity.time && (
                                      <span className="sm:hidden inline-flex items-center gap-1 text-[11px] font-medium text-primary mb-1">
                                        <Clock className="w-3 h-3" /> {activity.time}
                                      </span>
                                    )}
                                    <h5 className="font-semibold">{activity.title}</h5>
                                    {activity.location && (
                                      <p className="text-sm text-muted-foreground flex items-center gap-1 mt-1">
                                        <MapPin className="w-3 h-3" /> {activity.location}
                                      </p>
                                    )}
                                    {activity.description && (
                                      <p className="text-sm mt-3 leading-relaxed">{activity.description}</p>
                                    )}
                                  </div>
                                  {activity.estimatedCost && (
                                    <div className="text-sm font-medium text-foreground bg-primary/5 px-2 py-1 rounded-md h-fit whitespace-nowrap">
                                      ₹{activity.estimatedCost}
                                    </div>
                                  )}
                                </CardContent>
                              </Card>
                            ))
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>

          {/* Sticky Summary Sidebar */}
          <div className="space-y-6">
            <div className="sticky top-28 space-y-6">
              <Card className="border-border/40 bg-surface/30 backdrop-blur-md">
                <CardContent className="p-6">
                  <h3 className="font-heading font-semibold text-lg mb-6">Trip Summary</h3>
                  
                  <div className="space-y-4">
                    <div className="flex justify-between items-center py-2 border-b border-border/40">
                      <span className="text-muted-foreground flex items-center gap-2"><Clock className="w-4 h-4" /> Duration</span>
                      <span className="font-medium">{formatDurationSummary(activeTrip.startDate, activeTrip.endDate).label}</span>
                    </div>
                    
                    <div className="flex justify-between items-center py-2 border-b border-border/40">
                      <span className="text-muted-foreground flex items-center gap-2"><MapPin className="w-4 h-4" /> Destinations</span>
                      <span className="font-medium">{activeTrip.cities.length}</span>
                    </div>

                    <div className="flex justify-between items-center py-2 border-b border-border/40">
                      <span className="text-muted-foreground flex items-center gap-2"><IndianRupee className="w-4 h-4" /> Est. Cost</span>
                      <span className="font-medium font-heading">₹{(activeTrip.budget.totalEstimated).toLocaleString('en-IN')}</span>
                    </div>

                    <div className="flex justify-between items-center py-2">
                      <span className="text-muted-foreground">Per Person</span>
                      <span className="font-medium">₹{Math.round(activeTrip.budget.totalEstimated / Math.max(1, activeTrip.travelers)).toLocaleString('en-IN')}</span>
                    </div>
                  </div>
                </CardContent>
              </Card>
              
              {activeTrip.notes && (
                <Card className="border-border/40 bg-primary/5">
                  <CardContent className="p-6">
                    <h3 className="font-heading font-semibold text-sm uppercase tracking-wider text-primary mb-3">Notes</h3>
                    <p className="text-sm leading-relaxed">{activeTrip.notes}</p>
                  </CardContent>
                </Card>
              )}
            </div>
          </div>

        </div>
      </PageContainer>

      {/* Share Trip Dialog */}
      <Dialog open={shareOpen} onOpenChange={setShareOpen}>
        <DialogContent className="sm:max-w-md bg-background border-border/40">
          <DialogHeader>
            <DialogTitle>Share Trip</DialogTitle>
            <p className="text-sm text-muted-foreground mt-1">
              {activeTrip.name}
            </p>
          </DialogHeader>
          <div className="py-4 space-y-4">
            <div className="flex items-center justify-between p-4 border border-border/40 rounded-xl bg-surface/50">
              <div>
                <p className="font-medium text-sm">Public Link</p>
                <p className="text-xs text-muted-foreground">Anyone with the link can view</p>
              </div>
              <Button 
                variant={activeTrip.isPublic ? "default" : "outline"} 
                size="sm"
                onClick={() => updateTripPrivacy(activeTrip.id, !activeTrip.isPublic)}
              >
                {activeTrip.isPublic ? 'Enabled' : 'Enable Link'}
              </Button>
            </div>

            {activeTrip.isPublic && activeTrip.shareId && (
              <div className="flex items-center gap-2">
                <Input 
                  readOnly 
                  value={`${window.location.origin}/share/${activeTrip.shareId}`} 
                  className="bg-muted/50"
                />
                <Button 
                  size="icon" 
                  variant="outline" 
                  onClick={() => {
                    navigator.clipboard.writeText(`${window.location.origin}/share/${activeTrip.shareId}`);
                    toast({ title: 'Link copied to clipboard!' });
                  }}
                >
                  <Copy className="w-4 h-4" />
                </Button>
              </div>
            )}
            
            <p className="text-xs text-muted-foreground pt-1">
              Anyone with this link can view a read-only copy of your itinerary while Public Link is enabled.
            </p>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
