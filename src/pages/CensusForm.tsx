
import { useState, useEffect } from 'react';
import { useForm, FormProvider } from 'react-hook-form';
import { useParams, useNavigate } from 'react-router-dom';
import { supabase } from '../lib/supabase';
import { Button, Card, CardContent, CardHeader, CardTitle } from '../components/ui';
import { HeadOfHousehold, FamilyMembers, SocioEconomic, AssetsAndReligious } from '../components/census';
import type { HouseholdFormValues } from '../types';

export default function CensusForm() {
    const methods = useForm<HouseholdFormValues>({
        defaultValues: {
            family_members: [],
            is_pensioner: false,
            is_samurdhi_beneficiary: false,
            has_bicycle: false,
            has_motorbike: false,
            has_tuk_tuk: false,
            has_car_van: false,
            has_landmaster: false,
            has_tractor_4wd: false,
            has_boat: false,
            count_goats: 0,
            count_cows: 0,
            count_chickens: 0,
            has_toilet: false,
            has_electricity: false,
            muslim_since_birth: true,
            perform_qurban_through_mosque: false,
            declaration_confirmed: false,
            submission_date: new Date().toISOString().split('T')[0]
        }
    });

    const { id } = useParams<{ id: string }>();
    const navigate = useNavigate();
    const isEditMode = Boolean(id);

    const [isLoading, setIsLoading] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [submitSuccess, setSubmitSuccess] = useState(false);
    const [submitError, setSubmitError] = useState<string | null>(null);

    // Fetch data if Edit mode
    useEffect(() => {
        if (isEditMode && id) {
            fetchHousehold(id);
        }
    }, [id, isEditMode]);

    const fetchHousehold = async (householdId: string) => {
        setIsLoading(true);
        try {
            const { data, error } = await supabase
                .from('households')
                .select(`
                    *,
                    family_members (*)
                `)
                .eq('id', householdId)
                .single();

            if (error) throw error;

            if (data) {
                // Populate form
                methods.reset({
                    ...data,
                    // Ensure nested family members map correctly
                    family_members: data.family_members || []
                });
            }
        } catch (error) {
            console.error("Error loading household", error);
            setSubmitError("Failed to load existing data");
        } finally {
            setIsLoading(false);
        }
    };

    const onSubmit = async (data: HouseholdFormValues) => {
        setIsSubmitting(true);
        setSubmitError(null);
        setSubmitSuccess(false);

        try {
            let householdId = id;

            // 1. Household Operation (Insert or Update)
            if (isEditMode && id) {
                const { error: hhError } = await supabase
                    .from('households')
                    .update({
                        head_full_name: data.head_full_name,
                        address: data.address,
                        gs_division: data.gs_division,
                        phone_primary: data.phone_primary,
                        phone_secondary: data.phone_secondary,
                        nic_number: data.nic_number,
                        date_of_birth: data.date_of_birth,
                        age: data.age,
                        education_level: data.education_level,
                        main_occupation: data.main_occupation,
                        workplace_address: data.workplace_address,
                        monthly_income_range: data.monthly_income_range,
                        help_needed_description: data.help_needed_description,
                        marital_status: data.marital_status,
                        former_spouse_name: data.former_spouse_name,
                        housing_status: data.housing_status,
                        house_structure: data.house_structure,
                        land_details: data.land_details,
                        is_pensioner: data.is_pensioner,
                        is_samurdhi_beneficiary: data.is_samurdhi_beneficiary,
                        has_bicycle: data.has_bicycle,
                        has_motorbike: data.has_motorbike,
                        has_tuk_tuk: data.has_tuk_tuk,
                        has_car_van: data.has_car_van,
                        has_landmaster: data.has_landmaster,
                        has_tractor_4wd: data.has_tractor_4wd,
                        has_boat: data.has_boat,
                        count_goats: data.count_goats || 0,
                        count_cows: data.count_cows || 0,
                        count_chickens: data.count_chickens || 0,
                        has_toilet: data.has_toilet,
                        has_electricity: data.has_electricity,
                        water_source: data.water_source,
                        muslim_since_birth: data.muslim_since_birth,
                        previous_religion: data.previous_religion,
                        perform_qurban_through_mosque: data.perform_qurban_through_mosque,
                        suggestions_needs: data.suggestions_needs,
                        declaration_confirmed: data.declaration_confirmed,
                        submission_date: data.submission_date,
                        admin_remarks: data.admin_remarks
                    })
                    .eq('id', id);

                if (hhError) throw hhError;
            } else {
                const { data: householdData, error: hhError } = await supabase
                    .from('households')
                    .insert({
                        head_full_name: data.head_full_name,
                        address: data.address,
                        gs_division: data.gs_division,
                        phone_primary: data.phone_primary,
                        phone_secondary: data.phone_secondary,
                        nic_number: data.nic_number,
                        date_of_birth: data.date_of_birth,
                        age: data.age,
                        education_level: data.education_level,
                        main_occupation: data.main_occupation,
                        workplace_address: data.workplace_address,
                        monthly_income_range: data.monthly_income_range,
                        help_needed_description: data.help_needed_description,
                        marital_status: data.marital_status,
                        former_spouse_name: data.former_spouse_name,
                        housing_status: data.housing_status,
                        house_structure: data.house_structure,
                        land_details: data.land_details,
                        is_pensioner: data.is_pensioner,
                        is_samurdhi_beneficiary: data.is_samurdhi_beneficiary,
                        has_bicycle: data.has_bicycle,
                        has_motorbike: data.has_motorbike,
                        has_tuk_tuk: data.has_tuk_tuk,
                        has_car_van: data.has_car_van,
                        has_landmaster: data.has_landmaster,
                        has_tractor_4wd: data.has_tractor_4wd,
                        has_boat: data.has_boat,
                        count_goats: data.count_goats || 0,
                        count_cows: data.count_cows || 0,
                        count_chickens: data.count_chickens || 0,
                        has_toilet: data.has_toilet,
                        has_electricity: data.has_electricity,
                        water_source: data.water_source,
                        muslim_since_birth: data.muslim_since_birth,
                        previous_religion: data.previous_religion,
                        perform_qurban_through_mosque: data.perform_qurban_through_mosque,
                        suggestions_needs: data.suggestions_needs,
                        declaration_confirmed: data.declaration_confirmed,
                        submission_date: data.submission_date,
                        admin_remarks: data.admin_remarks
                    })
                    .select()
                    .single();

                if (hhError) throw hhError;
                householdId = householdData.id;
            }

            // 2. Family Members Operation
            // Strategy: For Edit, we Delete all existing and Re-insert (simplest way to handle adds/removes/edits without complex diffing)
            // Ideally should use upsert or diffing but Delete-Insert is safe for small lists < 10 items

            if (isEditMode && id) {
                const { error: delError } = await supabase
                    .from('family_members')
                    .delete()
                    .eq('household_id', id);
                if (delError) throw delError;
            }

            if (data.family_members && data.family_members.length > 0) {
                const membersToInsert = data.family_members.map(member => ({
                    household_id: householdId,
                    full_name: member.full_name,
                    relationship: member.relationship,
                    date_of_birth: member.date_of_birth || null,
                    age: member.age || null,
                    nic_number: member.nic_number || null,
                    gender: member.gender,
                    education_level: member.education_level,
                    occupation_or_school: member.occupation_or_school,
                    workplace_or_school_address: member.workplace_or_school_address,
                    mahalla_prayer_location: member.mahalla_prayer_location,
                    special_needs_categories: member.special_needs_categories || [],
                    is_university_student: member.is_university_student,
                    university_institute_name: member.university_institute_name || '',
                    university_course: member.university_course || '',
                    university_year: member.university_year || '',
                    is_foreign_employee: member.is_foreign_employee,
                    foreign_country: member.foreign_country || '',
                    foreign_contact_number: member.foreign_contact_number || '',
                }));

                const { error: membersError } = await supabase
                    .from('family_members')
                    .insert(membersToInsert);

                if (membersError) throw membersError;
            }

            setSubmitSuccess(true);
            if (!isEditMode) {
                methods.reset();
            }
            window.scrollTo(0, 0);

        } catch (error: any) {
            console.error('Submission error:', error);
            setSubmitError(error.message || "Failed to submit form");
        } finally {
            setIsSubmitting(false);
        }
    };

    if (isLoading) {
        return (
            <div className="container mx-auto p-4 max-w-4xl py-20 text-center">
                <div className="flex flex-col items-center justify-center space-y-4">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
                    <p className="text-slate-500">Loading household data...</p>
                </div>
            </div>
        );
    }

    if (submitSuccess) {
        return (
            <div className="container mx-auto p-4 max-w-3xl py-12">
                <Card className="bg-green-50 border-green-200">
                    <CardContent className="pt-6 text-center text-green-800">
                        <h2 className="text-2xl font-bold mb-2">Submission Successful!</h2>
                        <p className="mb-6">The household details have been recorded.</p>
                        <Button onClick={() => setSubmitSuccess(false)} className="bg-green-700 hover:bg-green-800 text-white">
                            Add Another Family
                        </Button>
                    </CardContent>
                </Card>
            </div>
        )
    }

    return (
        <div className="container mx-auto p-4 max-w-4xl pb-20">
            <Card className="shadow-lg">
                <CardHeader className="bg-slate-900 text-white rounded-t-xl text-center">
                    <CardTitle className="text-xl md:text-2xl mb-2 text-white">Mohaiyadeen Jumma Mosque - Family Data Collection Form 2025</CardTitle>
                    <p className="text-slate-300 text-sm">Census of residents in the Mahalla. Trustee Board, Batticaloa Road, Periyapalam, Mutur. (Reg No: 667/T28)</p>
                </CardHeader>
                <CardContent className="pt-6">
                    {submitError && (
                        <div className="bg-red-50 text-red-600 p-3 rounded-md mb-6 border border-red-200">
                            Error: {submitError}
                        </div>
                    )}

                    <FormProvider {...methods}>
                        <form onSubmit={methods.handleSubmit(onSubmit)} className="space-y-8">
                            <HeadOfHousehold />
                            <FamilyMembers />
                            <SocioEconomic />
                            <AssetsAndReligious />

                            <div className="pt-6 border-t border-slate-200 flex justify-end gap-4">
                                {isEditMode && (
                                    <Button
                                        type="button"
                                        variant="outline"
                                        onClick={() => navigate('/dashboard')}
                                        disabled={isSubmitting}
                                        className="h-12 px-6"
                                    >
                                        Cancel
                                    </Button>
                                )}
                                <Button type="submit" disabled={isSubmitting} className="w-full md:w-auto text-lg px-8 h-12">
                                    {isSubmitting ? 'Submitting...' : (isEditMode ? 'Update Records' : 'Submit Records')}
                                </Button>
                            </div>
                        </form>
                    </FormProvider>
                </CardContent>
            </Card>
        </div>
    )
}
