
export type Household = {
    id: string;
    head_full_name: string;
    address: string;
    gs_division: string;
    gender?: 'Male' | 'Female';
    continent?: string;
    nic_number: string;
    date_of_birth?: string;
    age?: number;
    phone_primary: string;
    phone_secondary?: string;
    education_level?: string;
    main_occupation?: string;
    workplace_address?: string;
    monthly_income_range?: string;

    // Special Needs Help
    help_needed_description?: string;

    // Socio-Economic
    marital_status?: string;
    former_spouse_name?: string;
    housing_status?: string;
    house_structure?: string;

    // Bank Account for Emergency Relief
    bank_account_name?: string;
    bank_account_number?: string;
    bank_name?: string;
    bank_branch?: string;

    land_details?: string;

    is_pensioner: boolean;
    is_samurdhi_beneficiary: boolean;

    // Assets
    has_bicycle: boolean;
    has_motorbike: boolean;
    has_tuk_tuk: boolean;
    has_car_van: boolean;
    has_landmaster: boolean;
    has_tractor_4wd: boolean;
    has_boat: boolean;

    count_goats: number;
    count_cows: number;
    count_chickens: number;

    // Facilities
    has_toilet: boolean;
    has_electricity: boolean;
    water_source?: string;

    // Religious
    muslim_since_birth: boolean;
    previous_religion?: string;
    perform_qurban_through_mosque: boolean;
    suggestions_needs?: string;

    // Declaration
    declaration_confirmed: boolean;
    submission_date?: string;

    admin_remarks?: string;
    created_at?: string;
};

export type FamilyMember = {
    id: string;
    household_id: string;
    full_name: string;
    relationship: string; // "Spouse", "Child", "Other"
    gender: 'Male' | 'Female';
    date_of_birth?: string; // or Age if calculated
    age?: number;
    nic_number?: string;
    education_level?: string;
    occupation_or_school?: string;
    health_issues?: string[];
    workplace_or_school_address?: string;
    mahalla_prayer_location?: string;

    // Special Categories
    special_needs_categories: string[];

    // Uni
    is_university_student: boolean;
    university_institute_name?: string;
    university_course?: string;
    university_year?: string;

    // Foreign
    is_foreign_employee: boolean;
    foreign_country?: string;
    foreign_contact_number?: string;
};

export type HouseholdFormValues = Omit<Household, 'id' | 'created_at'> & {
    family_members: Omit<FamilyMember, 'id' | 'household_id' | 'created_at'>[];
};

export type DisasterEvent = {
    id: string;
    name: string;
    event_date: string;
    is_active: boolean;
};

export type DisasterImpact = {
    id: string;
    event_id: string;
    household_id: string;
    is_affected: boolean;
    needs_food_water: boolean;
    needs_medical: boolean;
    needs_shelter: boolean;

    damage_agriculture?: boolean;
    damage_agriculture_details?: string;
    damage_livestock?: boolean;
    damage_livestock_details?: string;
    damage_buildings?: boolean;
    damage_buildings_details?: string;
    damage_household_items?: boolean;
    damage_household_items_details?: string;
    damage_vehicles?: boolean;
    damage_vehicles_details?: string;
    damage_documents?: boolean;
    damage_documents_details?: string;
    damage_other?: boolean;
    damage_other_details?: string;

    damage_description?: string;
};
