import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { supabase } from '../lib/supabase';
import { Button, Card, CardContent, Input } from '../components/ui';
import { AlertTriangle, Search, CheckCircle2, Home, Siren } from 'lucide-react';
import type { Household, DisasterEvent, DisasterImpact } from '../types';

export default function EmergencyDashboard() {
    const [searchTerm, setSearchTerm] = useState('');
    const [activeEvent, setActiveEvent] = useState<DisasterEvent | null>(null);
    const [allEvents, setAllEvents] = useState<DisasterEvent[]>([]);
    const [selectedEventId, setSelectedEventId] = useState<string>('');
    const [households, setHouseholds] = useState<Household[]>([]);
    const [impacts, setImpacts] = useState<Record<string, DisasterImpact>>({});
    const [isLoading, setIsLoading] = useState(true);
    const [editingImpact, setEditingImpact] = useState<DisasterImpact | null>(null);
    const [filterDamageType, setFilterDamageType] = useState<string>('');

    // Get the event we're currently viewing (selected or active)
    const viewingEvent = selectedEventId
        ? allEvents.find(e => e.id === selectedEventId) || activeEvent
        : activeEvent;

    useEffect(() => {
        fetchInitialData();
    }, []);

    const fetchInitialData = async () => {
        setIsLoading(true);
        try {
            // 1. Get All Events (both active and inactive)
            const { data: allEventsData } = await supabase
                .from('disaster_events')
                .select('*')
                .order('created_at', { ascending: false });

            if (allEventsData && allEventsData.length > 0) {
                setAllEvents(allEventsData);

                // Find the most recent active event
                const activeEventData = allEventsData.find(e => e.is_active);
                setActiveEvent(activeEventData || null);

                // Determine which event to load data for
                const eventToLoad = selectedEventId
                    ? allEventsData.find(e => e.id === selectedEventId)
                    : activeEventData;

                if (eventToLoad) {
                    setSelectedEventId(eventToLoad.id);

                    // 2. Get Households
                    const { data: hhData } = await supabase
                        .from('households')
                        .select('id, head_full_name, gs_division, address, phone_primary')
                        .order('gs_division', { ascending: true });

                    if (hhData) setHouseholds(hhData as unknown as Household[]);

                    // 3. Get Existing Impacts for this event
                    const { data: impactData } = await supabase
                        .from('disaster_impacts')
                        .select('*')
                        .eq('event_id', eventToLoad.id);

                    if (impactData) {
                        const impactMap: Record<string, DisasterImpact> = {};
                        impactData.forEach(item => {
                            impactMap[item.household_id] = item;
                        });
                        setImpacts(impactMap);
                    }
                }
            } else {
                setActiveEvent(null);
                setAllEvents([]);
            }

        } catch (error) {
            console.error("Error fetching emergency data", error);
        } finally {
            setIsLoading(false);
        }
    };

    const toggleStatus = async (householdId: string, isAffected: boolean) => {
        if (!viewingEvent) return;

        try {
            const { data } = await supabase
                .from('disaster_impacts')
                .upsert({
                    event_id: viewingEvent.id,
                    household_id: householdId,
                    is_affected: isAffected,
                    updated_at: new Date().toISOString()
                }, { onConflict: 'event_id, household_id' })
                .select()
                .single();

            if (data) {
                setImpacts(prev => ({
                    ...prev,
                    [householdId]: data
                }));
            }
        } catch (error) {
            console.error("Error updating status", error);
        }
    };

    const saveDamageDetails = async (updates: Partial<DisasterImpact>) => {
        if (!viewingEvent || !editingImpact) return;

        try {
            console.log('Saving damage details:', updates);

            const { data, error } = await supabase
                .from('disaster_impacts')
                .update({
                    damage_agriculture: updates.damage_agriculture || false,
                    damage_agriculture_details: updates.damage_agriculture_details || '',
                    damage_livestock: updates.damage_livestock || false,
                    damage_livestock_details: updates.damage_livestock_details || '',
                    damage_buildings: updates.damage_buildings || false,
                    damage_buildings_details: updates.damage_buildings_details || '',
                    damage_household_items: updates.damage_household_items || false,
                    damage_household_items_details: updates.damage_household_items_details || '',
                    damage_vehicles: updates.damage_vehicles || false,
                    damage_vehicles_details: updates.damage_vehicles_details || '',
                    damage_documents: updates.damage_documents || false,
                    damage_documents_details: updates.damage_documents_details || '',
                    damage_other: updates.damage_other || false,
                    damage_other_details: updates.damage_other_details || '',
                    updated_at: new Date().toISOString()
                })
                .eq('id', editingImpact.id)
                .select()
                .single();

            if (error) {
                console.error('Database error:', error);
                alert(`Error saving damage details: ${error.message}`);
                return;
            }

            if (data) {
                console.log('Saved successfully:', data);
                setImpacts(prev => ({
                    ...prev,
                    [data.household_id]: data
                }));
                setEditingImpact(null);
                alert('Damage details saved successfully!');
            }
        } catch (error: any) {
            console.error("Error updating damage details", error);
            alert(`Failed to save: ${error.message || 'Unknown error'}`);
        }
    };

    const createEvent = async () => {
        const name = prompt("Enter name for the new Disaster Event (e.g. 'Flood Dec 2025'):");
        if (!name) return;

        const keepOthersActive = confirm("Keep other events active? (Click OK to keep, Cancel to deactivate others)");

        try {
            if (!keepOthersActive) {
                await supabase.from('disaster_events').update({ is_active: false }).neq('id', '00000000-0000-0000-0000-000000000000');
            }

            const { data } = await supabase
                .from('disaster_events')
                .insert({ name, is_active: true })
                .select()
                .single();

            if (data) {
                setActiveEvent(data);
                fetchInitialData();
            }
        } catch (error) {
            alert("Failed to create event");
        }
    };

    const exportToCSV = async (filtered: boolean = false) => {
        if (!viewingEvent) return;

        try {
            let query = supabase
                .from('disaster_impacts')
                .select(`
                    *,
                    households (
                        head_full_name,
                        gs_division,
                        phone_primary,
                        address
                    )
                `)
                .eq('event_id', viewingEvent.id)
                .eq('is_affected', true);

            // Apply filters if requested
            if (filtered) {
                // If there's a search term, we use the frontend data because complex search + damage filter 
                // is easier to handle from the already fetched households and impacts.
                if (searchTerm.trim() || filterDamageType) {
                    const impactedData = filteredHouseholds
                        .filter(h => impacts[h.id]?.is_affected)
                        .map(h => ({
                            ...impacts[h.id],
                            households: h
                        }));

                    downloadCSV(impactedData, true);
                    return;
                }
            }

            const { data: impactsData, error } = await query;

            if (error) throw error;

            if (!impactsData || impactsData.length === 0) {
                alert('No affected households to export');
                return;
            }

            downloadCSV(impactsData, filtered);
        } catch (error) {
            console.error('Export error:', error);
            alert('Failed to export CSV');
        }
    };

    const downloadCSV = (data: any[], filtered: boolean) => {
        if (!viewingEvent) return;
        const headers = [
            'Name',
            'GS Division',
            'Phone',
            'Address',
            'Agriculture', 'Agriculture Details',
            'Livestock', 'Livestock Details',
            'Buildings', 'Buildings Details',
            'Household Items', 'Household Items Details',
            'Vehicles', 'Vehicles Details',
            'Documents', 'Documents Details',
            'Other', 'Other Details'
        ];

        const rows = data.map(impact => [
            (impact.households as any)?.head_full_name || '',
            (impact.households as any)?.gs_division || '',
            (impact.households as any)?.phone_primary || '',
            (impact.households as any)?.address || '',
            impact.damage_agriculture ? 'Yes' : 'No',
            impact.damage_agriculture_details || '',
            impact.damage_livestock ? 'Yes' : 'No',
            impact.damage_livestock_details || '',
            impact.damage_buildings ? 'Yes' : 'No',
            impact.damage_buildings_details || '',
            impact.damage_household_items ? 'Yes' : 'No',
            impact.damage_household_items_details || '',
            impact.damage_vehicles ? 'Yes' : 'No',
            impact.damage_vehicles_details || '',
            impact.damage_documents ? 'Yes' : 'No',
            impact.damage_documents_details || '',
            impact.damage_other ? 'Yes' : 'No',
            impact.damage_other_details || ''
        ]);

        const csvContent = [
            headers.join(','),
            ...rows.map(row => row.map(cell => `"${cell}"`).join(','))
        ].join('\n');

        const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
        const link = document.createElement('a');
        const url = URL.createObjectURL(blob);
        link.setAttribute('href', url);
        link.setAttribute('download', `${filtered ? 'Filtered_' : ''}${viewingEvent.name.replace(/\s+/g, '_')}_Emergency_Data.csv`);
        link.style.visibility = 'hidden';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        alert('CSV exported successfully!');
    };

    const closeEvent = async () => {
        if (!viewingEvent) return;

        const confirmed = confirm(`Are you sure you want to close "${viewingEvent.name}"? You can still export data after closing.`);
        if (!confirmed) return;

        try {
            const { error } = await supabase
                .from('disaster_events')
                .update({ is_active: false })
                .eq('id', viewingEvent.id);

            if (error) throw error;

            alert('Event closed successfully');
            fetchInitialData();
        } catch (error) {
            alert('Failed to close event');
        }
    };

    const deleteEvent = async () => {
        if (!viewingEvent || viewingEvent.is_active) return;

        const confirmed = confirm(`⚠️ DANGER: This will permanently delete "${viewingEvent.name}" and ALL its data. This cannot be undone. Are you absolutely sure?`);
        if (!confirmed) return;

        try {
            const { error } = await supabase
                .from('disaster_events')
                .delete()
                .eq('id', viewingEvent.id);

            if (error) throw error;

            alert('Event deleted successfully');
            setSelectedEventId('');
            fetchInitialData();
        } catch (error) {
            alert('Failed to delete event');
        }
    };

    const filteredHouseholds = households.filter(h => {
        const matchesSearch = h.head_full_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
            h.gs_division.toLowerCase().includes(searchTerm.toLowerCase()) ||
            h.phone_primary.includes(searchTerm);

        if (!matchesSearch) return false;

        if (filterDamageType) {
            const impact = impacts[h.id];
            if (!impact || !impact.is_affected) return false;
            return !!(impact as any)[filterDamageType];
        }

        return true;
    });

    if (isLoading) return <div className="p-8 text-center">Loading Emergency Data...</div>;

    if (!viewingEvent && allEvents.length === 0) {
        return (
            <div className="container mx-auto p-4 flex flex-col items-center justify-center min-h-[50vh]">
                <Link to="/dashboard" className="self-start mb-6">
                    <Button variant="outline" size="sm" className="gap-2">
                        <Home className="h-4 w-4" /> Back
                    </Button>
                </Link>
                <div className="text-center space-y-4">
                    <Siren className="h-16 w-16 text-slate-300 mx-auto" />
                    <h2 className="text-2xl font-bold text-slate-700">No Disaster Events</h2>
                    <p className="text-slate-500 max-w-md">To start Emergency Mode, create an active event (e.g., Flood, Cyclone).</p>
                    <Button onClick={createEvent} className="bg-red-600 hover:bg-red-700 text-white">
                        Create New Disaster Event
                    </Button>
                </div>
            </div>
        );
    }

    return (
        <div className="container mx-auto p-4 pb-20 max-w-2xl">
            <div className="mb-6">
                <div className="flex justify-between items-center mb-3">
                    <Link to="/dashboard">
                        <Button variant="outline" size="sm" className="gap-2 text-slate-600">
                            <Home className="h-4 w-4" /> Back
                        </Button>
                    </Link>
                    <div className="text-right">
                        <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
                            {viewingEvent?.is_active ? 'Active Event' : 'Past Event'}
                        </span>
                        <h1 className="text-xl font-bold text-red-600 flex items-center justify-end gap-2">
                            <AlertTriangle className="h-5 w-5" /> {viewingEvent?.name}
                        </h1>
                    </div>
                </div>

                {/* Event Selector - Show if there are multiple events */}
                {allEvents.length > 1 && (
                    <div className="mb-3">
                        <select
                            value={selectedEventId}
                            onChange={(e) => {
                                setSelectedEventId(e.target.value);
                                setTimeout(() => fetchInitialData(), 100);
                            }}
                            className="w-full p-2 border border-slate-300 rounded-md text-sm bg-white"
                        >
                            {allEvents.map(event => (
                                <option key={event.id} value={event.id}>
                                    {event.name} ({event.is_active ? 'Active' : 'Closed'}) - {new Date(event.event_date).toLocaleDateString()}
                                </option>
                            ))}
                        </select>
                    </div>
                )}

                <div className="flex gap-2 justify-end">
                    <Button
                        onClick={() => exportToCSV(false)}
                        size="sm"
                        variant="outline"
                        className="text-green-700 border-green-300 hover:bg-green-50"
                    >
                        📥 Export All
                    </Button>
                    {(searchTerm || filterDamageType) && (
                        <Button
                            onClick={() => exportToCSV(true)}
                            size="sm"
                            variant="outline"
                            className="bg-emerald-50 text-emerald-700 border-emerald-300 hover:bg-emerald-100"
                        >
                            🔍 Export Filtered
                        </Button>
                    )}
                    <Button
                        onClick={createEvent}
                        size="sm"
                        variant="outline"
                        className="text-blue-700 border-blue-300 hover:bg-blue-50"
                    >
                        + New Event
                    </Button>
                    {viewingEvent?.is_active ? (
                        <Button
                            onClick={closeEvent}
                            size="sm"
                            variant="outline"
                            className="text-slate-700 border-slate-300 hover:bg-slate-50"
                        >
                            Close Event
                        </Button>
                    ) : (
                        <Button
                            onClick={deleteEvent}
                            size="sm"
                            variant="outline"
                            className="text-red-700 border-red-300 hover:bg-red-50"
                        >
                            🗑️ Delete Event
                        </Button>
                    )}
                </div>
            </div>

            <div className="sticky top-0 bg-white z-10 pb-4 pt-2">
                <div className="relative">
                    <Search className="absolute left-3 top-3 h-5 w-5 text-slate-400" />
                    <Input
                        placeholder="Search Name, GS, or Phone..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="pl-10 h-12 text-lg shadow-sm"
                    />
                </div>

                <div className="mt-3">
                    <select
                        value={filterDamageType}
                        onChange={(e) => setFilterDamageType(e.target.value)}
                        className="w-full p-2 border border-slate-300 rounded-md text-sm bg-white h-10 shadow-sm focus:ring-2 focus:ring-red-500 transition-all font-medium"
                    >
                        <option value="">Filter by Damaged Property (All)</option>
                        <option value="damage_agriculture">🌾 Agriculture</option>
                        <option value="damage_livestock">🐄 Livestock</option>
                        <option value="damage_buildings">🏠 Buildings/House</option>
                        <option value="damage_household_items">🪑 Household Items</option>
                        <option value="damage_vehicles">🚗 Vehicles</option>
                        <option value="damage_documents">📄 Documents</option>
                        <option value="damage_other">⚠️ Other</option>
                    </select>
                </div>

                <div className="grid grid-cols-2 gap-4 mt-4">
                    <div className="bg-red-50 p-3 rounded-lg border border-red-100 text-center">
                        <div className="text-2xl font-bold text-red-600">
                            {Object.values(impacts).filter(i => i.is_affected).length}
                        </div>
                        <div className="text-xs font-semibold text-red-800 uppercase">Affected</div>
                    </div>
                    <div className="bg-green-50 p-3 rounded-lg border border-green-100 text-center">
                        <div className="text-2xl font-bold text-green-600">
                            {households.length - Object.values(impacts).filter(i => i.is_affected).length}
                        </div>
                        <div className="text-xs font-semibold text-green-800 uppercase">Safe / Unknown</div>
                    </div>
                </div>
            </div>

            <div className="space-y-3 mt-4">
                {filteredHouseholds.map(hh => {
                    const isAffected = impacts[hh.id]?.is_affected;
                    const isEditing = editingImpact?.household_id === hh.id;
                    const isViewingActive = viewingEvent?.is_active;

                    return (
                        <Card key={hh.id} className={`border ${isAffected ? 'border-red-200 bg-red-50' : 'border-slate-200'}`}>
                            <CardContent className="p-4">
                                <div className="flex justify-between items-center">
                                    <div>
                                        <h3 className="font-bold text-slate-900">{hh.head_full_name}</h3>
                                        <p className="text-sm text-slate-500">{hh.gs_division} • {hh.phone_primary}</p>
                                        <p className="text-xs text-slate-400 truncate max-w-[200px]">{hh.address}</p>
                                    </div>

                                    {isViewingActive && (
                                        <div className="flex gap-2">
                                            <button
                                                onClick={() => toggleStatus(hh.id, true)}
                                                className={`p-3 rounded-full transition-all ${isAffected
                                                    ? 'bg-red-600 text-white shadow-md scale-110'
                                                    : 'bg-slate-100 text-slate-400 hover:bg-red-100 hover:text-red-500'
                                                    }`}
                                            >
                                                <AlertTriangle className="h-6 w-6" />
                                            </button>
                                            <button
                                                onClick={() => toggleStatus(hh.id, false)}
                                                className={`p-3 rounded-full transition-all ${!isAffected && impacts[hh.id]
                                                    ? 'bg-green-600 text-white shadow-md'
                                                    : 'bg-slate-100 text-slate-400 hover:bg-green-100 hover:text-green-500'
                                                    }`}
                                            >
                                                <CheckCircle2 className="h-6 w-6" />
                                            </button>
                                        </div>
                                    )}
                                </div>

                                {/* Display saved damage details */}
                                {isAffected && impacts[hh.id] && !isEditing && (
                                    <>
                                        {(impacts[hh.id].damage_agriculture ||
                                            impacts[hh.id].damage_livestock ||
                                            impacts[hh.id].damage_buildings ||
                                            impacts[hh.id].damage_household_items ||
                                            impacts[hh.id].damage_vehicles ||
                                            impacts[hh.id].damage_documents ||
                                            impacts[hh.id].damage_other) && (
                                                <div className="mt-3 pt-3 border-t border-red-100">
                                                    <p className="text-xs font-semibold text-red-700 mb-2">Reported Damages:</p>
                                                    <div className="flex flex-wrap gap-1.5">
                                                        {impacts[hh.id].damage_agriculture && (
                                                            <div className="flex flex-col gap-0.5">
                                                                <span className="px-2 py-1 bg-red-100 text-red-700 text-xs rounded-full w-fit">🌾 Agriculture</span>
                                                                {impacts[hh.id].damage_agriculture_details && <span className="text-[10px] text-red-600 ml-2 italic">{impacts[hh.id].damage_agriculture_details}</span>}
                                                            </div>
                                                        )}
                                                        {impacts[hh.id].damage_livestock && (
                                                            <div className="flex flex-col gap-0.5">
                                                                <span className="px-2 py-1 bg-red-100 text-red-700 text-xs rounded-full w-fit">🐄 Livestock</span>
                                                                {impacts[hh.id].damage_livestock_details && <span className="text-[10px] text-red-600 ml-2 italic">{impacts[hh.id].damage_livestock_details}</span>}
                                                            </div>
                                                        )}
                                                        {impacts[hh.id].damage_buildings && (
                                                            <div className="flex flex-col gap-0.5">
                                                                <span className="px-2 py-1 bg-red-100 text-red-700 text-xs rounded-full w-fit">🏠 Buildings</span>
                                                                {impacts[hh.id].damage_buildings_details && <span className="text-[10px] text-red-600 ml-2 italic">{impacts[hh.id].damage_buildings_details}</span>}
                                                            </div>
                                                        )}
                                                        {impacts[hh.id].damage_household_items && (
                                                            <div className="flex flex-col gap-0.5">
                                                                <span className="px-2 py-1 bg-red-100 text-red-700 text-xs rounded-full w-fit">🪑 Household Items</span>
                                                                {impacts[hh.id].damage_household_items_details && <span className="text-[10px] text-red-600 ml-2 italic">{impacts[hh.id].damage_household_items_details}</span>}
                                                            </div>
                                                        )}
                                                        {impacts[hh.id].damage_vehicles && (
                                                            <div className="flex flex-col gap-0.5">
                                                                <span className="px-2 py-1 bg-red-100 text-red-700 text-xs rounded-full w-fit">🚗 Vehicles</span>
                                                                {impacts[hh.id].damage_vehicles_details && <span className="text-[10px] text-red-600 ml-2 italic">{impacts[hh.id].damage_vehicles_details}</span>}
                                                            </div>
                                                        )}
                                                        {impacts[hh.id].damage_documents && (
                                                            <div className="flex flex-col gap-0.5">
                                                                <span className="px-2 py-1 bg-red-100 text-red-700 text-xs rounded-full w-fit">📄 Documents</span>
                                                                {impacts[hh.id].damage_documents_details && <span className="text-[10px] text-red-600 ml-2 italic">{impacts[hh.id].damage_documents_details}</span>}
                                                            </div>
                                                        )}
                                                        {impacts[hh.id].damage_other && (
                                                            <div className="flex flex-col gap-0.5">
                                                                <span className="px-2 py-1 bg-red-100 text-red-700 text-xs rounded-full w-fit">⚠️ Other</span>
                                                                {impacts[hh.id].damage_other_details && <span className="text-[10px] text-red-600 ml-2 italic">{impacts[hh.id].damage_other_details}</span>}
                                                            </div>
                                                        )}
                                                    </div>
                                                </div>
                                            )}
                                        {isViewingActive && (
                                            <div className="mt-4 pt-4 border-t border-red-100">
                                                <Button
                                                    size="sm"
                                                    variant="outline"
                                                    className="w-full bg-white text-red-600 border-red-200 hover:bg-red-50"
                                                    onClick={() => setEditingImpact(impacts[hh.id])}
                                                >
                                                    {(impacts[hh.id].damage_agriculture ||
                                                        impacts[hh.id].damage_livestock ||
                                                        impacts[hh.id].damage_buildings ||
                                                        impacts[hh.id].damage_household_items ||
                                                        impacts[hh.id].damage_vehicles ||
                                                        impacts[hh.id].damage_documents ||
                                                        impacts[hh.id].damage_other)
                                                        ? 'Edit Damage Details'
                                                        : 'Report Specific Damages'}
                                                </Button>
                                            </div>
                                        )}
                                    </>
                                )}
                            </CardContent>

                            {isEditing && (
                                <div className="p-4 bg-white border-t border-red-100 rounded-b-lg space-y-3 shadow-inner">
                                    <h4 className="font-semibold text-sm text-slate-700">Select Damaged Property:</h4>
                                    <div className="grid grid-cols-2 gap-2">
                                        {[
                                            { key: 'damage_agriculture', label: 'Agriculture' },
                                            { key: 'damage_livestock', label: 'Livestock' },
                                            { key: 'damage_buildings', label: 'Buildings/House' },
                                            { key: 'damage_household_items', label: 'Household Items' },
                                            { key: 'damage_vehicles', label: 'Vehicles' },
                                            { key: 'damage_documents', label: 'Documents' },
                                            { key: 'damage_other', label: 'Other' },
                                        ].map((item) => (
                                            <div key={item.key} className="space-y-1">
                                                <label className="flex items-center space-x-2 p-2 rounded border border-slate-100 hover:bg-slate-50 cursor-pointer">
                                                    <input
                                                        type="checkbox"
                                                        checked={!!(editingImpact as any)[item.key]}
                                                        onChange={(e) => {
                                                            const newVal = e.target.checked;
                                                            setEditingImpact(prev => prev ? ({ ...prev, [item.key]: newVal }) : null);
                                                        }}
                                                        className="rounded text-red-600 focus:ring-red-500"
                                                    />
                                                    <span className="text-sm text-slate-700">{item.label}</span>
                                                </label>
                                                {!!(editingImpact as any)[item.key] && (
                                                    <Input
                                                        placeholder="Brief details..."
                                                        value={(editingImpact as any)[`${item.key}_details`] || ''}
                                                        onChange={(e) => {
                                                            const newVal = e.target.value;
                                                            setEditingImpact(prev => prev ? ({ ...prev, [`${item.key}_details`]: newVal }) : null);
                                                        }}
                                                        className="h-8 text-xs ml-6 w-[calc(100%-1.5rem)]"
                                                    />
                                                )}
                                            </div>
                                        ))}
                                    </div>
                                    <div className="flex justify-end gap-2 pt-2">
                                        <Button
                                            size="sm"
                                            variant="ghost"
                                            onClick={() => setEditingImpact(null)}
                                        >
                                            Cancel
                                        </Button>
                                        <Button
                                            size="sm"
                                            className="bg-red-600 hover:bg-red-700 text-white"
                                            onClick={() => saveDamageDetails(editingImpact)}
                                        >
                                            Save Details
                                        </Button>
                                    </div>
                                </div>
                            )}
                        </Card>
                    )
                })}

                {filteredHouseholds.length === 0 && (
                    <div className="text-center py-10 text-slate-500">
                        No households found matching "{searchTerm}"
                    </div>
                )}
            </div>
        </div>
    )
}
