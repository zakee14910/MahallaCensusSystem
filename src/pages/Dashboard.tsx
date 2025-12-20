import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { Button, Card, CardContent, CardHeader, CardTitle, Input } from '../components/ui';
import { Search, Loader2, Trash2 } from 'lucide-react';
import type { Household } from '../types';
import { Link } from 'react-router-dom';

export default function Dashboard() {
    const [stats, setStats] = useState({
        totalHouseholds: 0,
        totalMembers: 0,
        pendingReview: 0
    });
    const [households, setHouseholds] = useState<Household[]>([]);
    const [loading, setLoading] = useState(true);
    const [searchQuery, setSearchQuery] = useState('');
    const [filterIncome, setFilterIncome] = useState('');
    const [filterGS, setFilterGS] = useState('');
    const [filterGender, setFilterGender] = useState('');

    useEffect(() => {
        fetchData();
    }, [filterIncome, filterGS, filterGender]); // Re-fetch when filters change

    const fetchData = async () => {
        setLoading(true);
        try {
            // Fetch stats
            const { count: householdCount } = await supabase.from('households').select('*', { count: 'exact', head: true });
            const { count: memberCount } = await supabase.from('family_members').select('*', { count: 'exact', head: true });

            setStats({
                totalHouseholds: householdCount || 0,
                totalMembers: (householdCount || 0) + (memberCount || 0),
                pendingReview: 0
            });

            // Build query
            let query = supabase
                .from('households')
                .select('*')
                .order('created_at', { ascending: false });

            // Apply Search
            if (searchQuery.trim()) {
                query = query.or(`head_full_name.ilike.%${searchQuery}%,nic_number.ilike.%${searchQuery}%,phone_primary.ilike.%${searchQuery}%`);
            }

            // Apply Filters
            if (filterIncome) {
                query = query.eq('monthly_income_range', filterIncome);
            }
            if (filterGS.trim()) {
                query = query.ilike('gs_division', `%${filterGS}%`);
            }
            if (filterGender) {
                query = query.eq('gender', filterGender);
            }

            const { data } = await query.limit(50);

            if (data) {
                setHouseholds(data as Household[]);
            }

        } catch (error) {
            console.error("Error fetching dashboard data", error);
        } finally {
            setLoading(false);
        }
    };

    // Trigger search explicitly on button/enter, but filters trigger automatically
    const handleSearch = () => fetchData();

    const handleDelete = async (id: string) => {
        if (!confirm('Are you sure you want to delete this household? This action cannot be undone.')) return;

        try {
            const { error } = await supabase
                .from('households')
                .delete()
                .eq('id', id);

            if (error) throw error;

            // Refresh data
            fetchData();
        } catch (error) {
            console.error('Error deleting household:', error);
            alert('Failed to delete record');
        }
    };

    const exportToCSV = async (filtered: boolean = false) => {
        try {
            // Build query
            let query = supabase
                .from('households')
                .select(`
                    *,
                    family_members (*)
                `)
                .order('created_at', { ascending: false });

            // Apply Filters if requested
            if (filtered) {
                if (searchQuery.trim()) {
                    query = query.or(`head_full_name.ilike.%${searchQuery}%,nic_number.ilike.%${searchQuery}%,phone_primary.ilike.%${searchQuery}%`);
                }
                if (filterIncome) {
                    query = query.eq('monthly_income_range', filterIncome);
                }
                if (filterGS.trim()) {
                    query = query.ilike('gs_division', `%${filterGS}%`);
                }
                if (filterGender) {
                    query = query.eq('gender', filterGender);
                }
            }

            const { data: householdsData, error } = await query;

            if (error) throw error;

            if (!householdsData || householdsData.length === 0) {
                alert('No data to export');
                return;
            }

            // Build CSV with all household and family member details
            const headers = [
                'Head Name', 'Address', 'GS Division', 'Head Gender', 'Continent', 'NIC', 'DOB', 'Age',
                'Phone Primary', 'Phone Secondary', 'Education', 'Occupation', 'Income Range',
                'Marital Status', 'Housing Status', 'House Structure',
                'Bank Account Name', 'Bank Account Number', 'Bank Name', 'Bank Branch',
                'Family Member Name', 'Relationship', 'Gender', 'Member DOB', 'Member Age',
                'Member Education', 'Member Occupation', 'Health Issues',
                'Pensioner', 'Samurdhi', 'Has Bicycle', 'Has Motorbike', 'Has Tuk Tuk',
                'Has Car/Van', 'Has Landmaster', 'Has Tractor', 'Has Boat',
                'Goats', 'Cows', 'Chickens', 'Has Toilet', 'Has Electricity', 'Water Source'
            ];

            const rows: string[][] = [];

            householdsData.forEach(hh => {
                const familyMembers = (hh.family_members as any[]) || [];

                if (familyMembers.length === 0) {
                    // Add household row even if no family members
                    rows.push([
                        hh.head_full_name || '',
                        hh.address || '',
                        hh.gs_division || '',
                        hh.gender || '',
                        hh.continent || '',
                        hh.nic_number || '',
                        hh.date_of_birth || '',
                        hh.age?.toString() || '',
                        hh.phone_primary || '',
                        hh.phone_secondary || '',
                        hh.education_level || '',
                        hh.main_occupation || '',
                        hh.monthly_income_range || '',
                        hh.marital_status || '',
                        hh.housing_status || '',
                        hh.house_structure || '',
                        hh.bank_account_name || '',
                        hh.bank_account_number || '',
                        hh.bank_name || '',
                        hh.bank_branch || '',
                        '', '', '', '', '', '', '', '', // Family member fields
                        hh.is_pensioner ? 'Yes' : 'No',
                        hh.is_samurdhi_beneficiary ? 'Yes' : 'No',
                        hh.has_bicycle ? 'Yes' : 'No',
                        hh.has_motorbike ? 'Yes' : 'No',
                        hh.has_tuk_tuk ? 'Yes' : 'No',
                        hh.has_car_van ? 'Yes' : 'No',
                        hh.has_landmaster ? 'Yes' : 'No',
                        hh.has_tractor_4wd ? 'Yes' : 'No',
                        hh.has_boat ? 'Yes' : 'No',
                        hh.count_goats?.toString() || '0',
                        hh.count_cows?.toString() || '0',
                        hh.count_chickens?.toString() || '0',
                        hh.has_toilet ? 'Yes' : 'No',
                        hh.has_electricity ? 'Yes' : 'No',
                        hh.water_source || ''
                    ]);
                } else {
                    // Add one row per family member
                    familyMembers.forEach(member => {
                        rows.push([
                            hh.head_full_name || '',
                            hh.address || '',
                            hh.gs_division || '',
                            hh.gender || '',
                            hh.continent || '',
                            hh.nic_number || '',
                            hh.date_of_birth || '',
                            hh.age?.toString() || '',
                            hh.phone_primary || '',
                            hh.phone_secondary || '',
                            hh.education_level || '',
                            hh.main_occupation || '',
                            hh.monthly_income_range || '',
                            hh.marital_status || '',
                            hh.housing_status || '',
                            hh.house_structure || '',
                            hh.bank_account_name || '',
                            hh.bank_account_number || '',
                            hh.bank_name || '',
                            hh.bank_branch || '',
                            member.full_name || '',
                            member.relationship || '',
                            member.gender || '',
                            member.date_of_birth || '',
                            member.age?.toString() || '',
                            member.education_level || '',
                            member.occupation_or_school || '',
                            member.health_issues ? member.health_issues.join('; ') : '',
                            hh.is_pensioner ? 'Yes' : 'No',
                            hh.is_samurdhi_beneficiary ? 'Yes' : 'No',
                            hh.has_bicycle ? 'Yes' : 'No',
                            hh.has_motorbike ? 'Yes' : 'No',
                            hh.has_tuk_tuk ? 'Yes' : 'No',
                            hh.has_car_van ? 'Yes' : 'No',
                            hh.has_landmaster ? 'Yes' : 'No',
                            hh.has_tractor_4wd ? 'Yes' : 'No',
                            hh.has_boat ? 'Yes' : 'No',
                            hh.count_goats?.toString() || '0',
                            hh.count_cows?.toString() || '0',
                            hh.count_chickens?.toString() || '0',
                            hh.has_toilet ? 'Yes' : 'No',
                            hh.has_electricity ? 'Yes' : 'No',
                            hh.water_source || ''
                        ]);
                    });
                }
            });

            const csvContent = [
                headers.join(','),
                ...rows.map(row => row.map(cell => `"${cell}"`).join(','))
            ].join('\n');

            // Download
            const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
            const link = document.createElement('a');
            const url = URL.createObjectURL(blob);
            link.setAttribute('href', url);
            link.setAttribute('download', `${filtered ? 'Filtered' : 'Full'}_Census_Data_${new Date().toISOString().split('T')[0]}.csv`);
            link.style.visibility = 'hidden';
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);

            alert('Census data exported successfully!');
        } catch (error) {
            console.error('Export error:', error);
            alert('Failed to export census data');
        }
    };

    const importFromCSV = async (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (!file) return;

        if (!confirm('⚠️ WARNING: This will import data from the CSV file. Existing records with the same NIC will be skipped. Continue?')) {
            event.target.value = '';
            return;
        }

        try {
            const text = await file.text();
            const lines = text.split('\n').filter(line => line.trim());

            if (lines.length < 2) {
                alert('CSV file is empty or invalid');
                event.target.value = '';
                return;
            }

            // Skip header line
            const dataLines = lines.slice(1);

            // Group rows by household (same head name and NIC)
            const householdMap = new Map<string, any>();

            for (const line of dataLines) {
                // Parse CSV line (handle quoted fields)
                const values = line.match(/(".*?"|[^",]+)(?=\s*,|\s*$)/g)?.map(v => v.replace(/^"|"$/g, '').trim()) || [];

                if (values.length < 15) continue; // Skip invalid rows

                const [
                    headName, address, gsDiv, continent, nic, dob, age,
                    phonePrimary, phoneSecondary, education, occupation, incomeRange,
                    maritalStatus, housingStatus, houseStructure,
                    bankAccName, bankAccNumber, bankName, bankBranch,
                    memberName, relationship, gender, memberDOB, memberAge,
                    memberEducation, memberOccupation, healthIssues,
                    isPensioner, isSamurdhi, hasBicycle, hasMotorbike, hasTukTuk,
                    hasCarVan, hasLandmaster, hasTractor, hasBoat,
                    goats, cows, chickens, hasToilet, hasElectricity, waterSource
                ] = values;

                const householdKey = `${nic}-${headName}`;

                if (!householdMap.has(householdKey)) {
                    householdMap.set(householdKey, {
                        head_full_name: headName,
                        address,
                        gs_division: gsDiv,
                        continent,
                        nic_number: nic,
                        date_of_birth: dob || null,
                        age: age ? parseInt(age) : null,
                        phone_primary: phonePrimary,
                        phone_secondary: phoneSecondary,
                        education_level: education,
                        main_occupation: occupation,
                        monthly_income_range: incomeRange,
                        marital_status: maritalStatus,
                        housing_status: housingStatus,
                        house_structure: houseStructure,
                        bank_account_name: bankAccName,
                        bank_account_number: bankAccNumber,
                        bank_name: bankName,
                        bank_branch: bankBranch,
                        is_pensioner: isPensioner === 'Yes',
                        is_samurdhi_beneficiary: isSamurdhi === 'Yes',
                        has_bicycle: hasBicycle === 'Yes',
                        has_motorbike: hasMotorbike === 'Yes',
                        has_tuk_tuk: hasTukTuk === 'Yes',
                        has_car_van: hasCarVan === 'Yes',
                        has_landmaster: hasLandmaster === 'Yes',
                        has_tractor_4wd: hasTractor === 'Yes',
                        has_boat: hasBoat === 'Yes',
                        count_goats: goats ? parseInt(goats) : 0,
                        count_cows: cows ? parseInt(cows) : 0,
                        count_chickens: chickens ? parseInt(chickens) : 0,
                        has_toilet: hasToilet === 'Yes',
                        has_electricity: hasElectricity === 'Yes',
                        water_source: waterSource,
                        family_members: []
                    });
                }

                // Add family member if present
                if (memberName) {
                    const household = householdMap.get(householdKey);
                    household.family_members.push({
                        full_name: memberName,
                        relationship,
                        gender,
                        date_of_birth: memberDOB || null,
                        age: memberAge ? parseInt(memberAge) : null,
                        education_level: memberEducation,
                        occupation_or_school: memberOccupation,
                        health_issues: healthIssues ? healthIssues.split(';').map(h => h.trim()).filter(Boolean) : []
                    });
                }
            }

            // Insert households into database
            let successCount = 0;
            let skipCount = 0;
            let errorCount = 0;

            for (const [, householdData] of householdMap) {
                try {
                    // Check if household already exists
                    const { data: existing } = await supabase
                        .from('households')
                        .select('id')
                        .eq('nic_number', householdData.nic_number)
                        .single();

                    if (existing) {
                        skipCount++;
                        continue;
                    }

                    // Insert household
                    const familyMembers = householdData.family_members;
                    delete householdData.family_members;

                    const { data: newHousehold, error: hhError } = await supabase
                        .from('households')
                        .insert(householdData)
                        .select('id')
                        .single();

                    if (hhError) throw hhError;

                    // Insert family members
                    if (familyMembers.length > 0 && newHousehold) {
                        const membersToInsert = familyMembers.map((member: any) => ({
                            ...member,
                            household_id: newHousehold.id
                        }));

                        const { error: memberError } = await supabase
                            .from('family_members')
                            .insert(membersToInsert);

                        if (memberError) throw memberError;
                    }

                    successCount++;
                } catch (error) {
                    console.error('Error inserting household:', error);
                    errorCount++;
                }
            }

            alert(`Import complete!\n✅ Imported: ${successCount}\n⏭️ Skipped (duplicates): ${skipCount}\n❌ Errors: ${errorCount}`);

            // Refresh dashboard
            fetchData();
            event.target.value = '';
        } catch (error) {
            console.error('Import error:', error);
            alert('Failed to import CSV file');
            event.target.value = '';
        }
    };

    return (
        <div className="container mx-auto p-4 pb-20">
            <div className="flex justify-between items-center mb-6">
                <h1 className="text-3xl font-bold text-slate-800 tracking-tight">Admin Dashboard</h1>
                <div className="flex gap-3">
                    <Button
                        onClick={() => exportToCSV(false)}
                        variant="outline"
                        className="gap-2 bg-green-50 text-green-700 border-green-300 hover:bg-green-100"
                    >
                        📥 Export All
                    </Button>
                    <Button
                        onClick={() => exportToCSV(true)}
                        variant="outline"
                        className="gap-2 bg-emerald-50 text-emerald-700 border-emerald-300 hover:bg-emerald-100"
                    >
                        🔍 Export Filtered
                    </Button>
                    <Button
                        onClick={() => document.getElementById('csv-upload')?.click()}
                        variant="outline"
                        className="gap-2 bg-blue-50 text-blue-700 border-blue-300 hover:bg-blue-100"
                    >
                        📤 Import CSV
                    </Button>
                    <input
                        id="csv-upload"
                        type="file"
                        accept=".csv"
                        onChange={importFromCSV}
                        className="hidden"
                    />
                    <Link to="/emergency">
                        <Button variant="destructive" className="gap-2 shadow-sm font-semibold">
                            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="lucide lucide-siren"><path d="M7 12a5 5 0 0 1 5-5v0a5 5 0 0 1 5 5v6H7v-6Z" /><path d="M5 20a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v2H5v-2Z" /><path d="M21 12h1" /><path d="M18.5 7.5 19 8" /><path d="M2 12h1" /><path d="M5 8l.5-.5" /><path d="M12 2v5" /></svg>
                            Emergency Mode
                        </Button>
                    </Link>
                </div>
            </div>

            {/* Stats Cards */}
            <div className="grid gap-4 md:grid-cols-3 mb-8">
                <Card>
                    <CardHeader className="pb-2">
                        <CardTitle className="text-sm font-medium text-slate-500">Total Households</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="text-3xl font-bold text-slate-900">{stats.totalHouseholds}</div>
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader className="pb-2">
                        <CardTitle className="text-sm font-medium text-slate-500">Total Population</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="text-3xl font-bold text-slate-900">{stats.totalMembers}</div>
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader className="pb-2">
                        <CardTitle className="text-sm font-medium text-slate-500">Avg. Family Size</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="text-3xl font-bold text-slate-900">
                            {stats.totalHouseholds ? (stats.totalMembers / stats.totalHouseholds).toFixed(1) : 0}
                        </div>
                    </CardContent>
                </Card>
            </div>

            {/* Filters & Search */}
            <Card className="mb-6">
                <CardContent className="pt-6">
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                        {/* Search */}
                        <div className="md:col-span-2 relative">
                            <Search className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
                            <Input
                                placeholder="Search Name, NIC, or Phone"
                                className="pl-9"
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
                            />
                        </div>

                        {/* GS Filter */}
                        <div className="relative">
                            <Input
                                placeholder="Filter by GS Division"
                                value={filterGS}
                                onChange={(e) => setFilterGS(e.target.value)}
                            />
                        </div>

                        {/* Income Filter */}
                        <div>
                            <select
                                className="flex h-11 w-full rounded-lg border border-input bg-white px-3 py-2 text-sm ring-offset-background focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-1 disabled:cursor-not-allowed disabled:opacity-50 appearance-none shadow-sm hover:border-slate-400 transition-colors"
                                value={filterIncome}
                                onChange={(e) => setFilterIncome(e.target.value)}
                            >
                                <option value="">All Income Ranges</option>
                                <option value="Less than 15,000">Less than 15,000</option>
                                <option value="15,000 - 30,000">15,000 - 30,000</option>
                                <option value="30,000 - 45,000">30,000 - 45,000</option>
                                <option value="45,000 - 60,000">45,000 - 60,000</option>
                                <option value="Above 60,000">Above 60,000</option>
                            </select>
                        </div>

                        {/* Gender Filter */}
                        <div>
                            <select
                                className="flex h-11 w-full rounded-lg border border-input bg-white px-3 py-2 text-sm ring-offset-background focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-1 disabled:cursor-not-allowed disabled:opacity-50 appearance-none shadow-sm hover:border-slate-400 transition-colors"
                                value={filterGender}
                                onChange={(e) => setFilterGender(e.target.value)}
                            >
                                <option value="">All Genders</option>
                                <option value="Male">Male</option>
                                <option value="Female">Female</option>
                            </select>
                        </div>

                        <div className="md:col-span-4 flex justify-end">
                            <Button onClick={handleSearch} className="w-full md:w-auto">Apply Search</Button>
                        </div>
                    </div>
                </CardContent>
            </Card>

            {/* Main Table */}
            <Card>
                <CardHeader className="flex flex-row items-center justify-between">
                    <CardTitle>Registered Households</CardTitle>
                    <div className="text-sm text-slate-500">{households.length} records shown</div>
                </CardHeader>
                <CardContent>
                    <div className="overflow-x-auto rounded-lg border border-slate-100">
                        <table className="w-full text-sm text-left">
                            <thead className="bg-slate-50/50 text-slate-600 font-semibold border-b border-slate-100">
                                <tr>
                                    <th className="px-4 py-4">Head of Household</th>
                                    <th className="px-4 py-4">NIC</th>
                                    <th className="px-4 py-4">Address</th>
                                    <th className="px-4 py-4">Phone</th>
                                    <th className="px-4 py-4">Structure</th>
                                    <th className="px-4 py-4">Income</th>
                                    <th className="px-4 py-4">GS Division</th>
                                    <th className="px-4 py-4">Submission Date</th>
                                    <th className="px-4 py-4 text-right">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-50">
                                {loading ? (
                                    <tr>
                                        <td colSpan={9} className="px-4 py-12 text-center text-slate-500">
                                            <div className="flex flex-col justify-center items-center gap-3">
                                                <Loader2 className="h-6 w-6 animate-spin text-primary" />
                                                <span>Loading data...</span>
                                            </div>
                                        </td>
                                    </tr>
                                ) : households.length === 0 ? (
                                    <tr>
                                        <td colSpan={9} className="px-4 py-12 text-center text-slate-500">No records found matching your filters.</td>
                                    </tr>
                                ) : (
                                    households.map((hh) => (
                                        <tr key={hh.id} className="hover:bg-slate-50/80 transition-colors group">
                                            <td className="px-4 py-3 font-medium text-slate-900">{hh.head_full_name}</td>
                                            <td className="px-4 py-3 text-slate-600 font-mono text-xs">{hh.nic_number}</td>
                                            <td className="px-4 py-3 text-slate-600 max-w-xs truncate">{hh.address}</td>
                                            <td className="px-4 py-3 text-slate-600">{hh.phone_primary}</td>
                                            <td className="px-4 py-3 text-slate-600">{hh.house_structure}</td>
                                            <td className="px-4 py-3 text-slate-600">
                                                <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-slate-100 text-slate-800">
                                                    {hh.monthly_income_range}
                                                </span>
                                            </td>
                                            <td className="px-4 py-3 text-slate-600">{hh.gs_division}</td>
                                            <td className="px-4 py-3 text-slate-500 text-xs">{hh.submission_date}</td>
                                            <td className="px-4 py-3 text-right">
                                                <div className="flex justify-end gap-2">
                                                    <Link to={`/edit/${hh.id}`}>
                                                        <Button variant="outline" size="sm" className="h-8 w-8 p-0 text-slate-600 hover:text-blue-600 hover:bg-blue-50">
                                                            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="lucide lucide-pencil"><path d="M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z" /><path d="m15 5 4 4" /></svg>
                                                        </Button>
                                                    </Link>
                                                    <Button
                                                        variant="outline"
                                                        size="sm"
                                                        className="h-8 w-8 p-0 text-slate-600 hover:text-red-600 hover:bg-red-50"
                                                        onClick={() => handleDelete(hh.id)}
                                                    >
                                                        <Trash2 className="h-4 w-4" />
                                                    </Button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>
                </CardContent>
            </Card>
        </div>
    )
}
