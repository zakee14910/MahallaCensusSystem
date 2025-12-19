import { useFormContext, useFieldArray } from 'react-hook-form';
import { Plus, Trash2 } from 'lucide-react';
import { Input, Label, Select, Button, Checkbox, Card, CardContent } from '../ui';
import type { HouseholdFormValues } from '../../types';
import { differenceInYears } from 'date-fns';

export function FamilyMembers() {
    const { register, control, formState: { errors }, setValue } = useFormContext<HouseholdFormValues>();
    const { fields, append, remove } = useFieldArray({
        control,
        name: "family_members"
    });

    const handleDOBChange = (index: number, dateStr: string) => {
        if (dateStr) {
            const age = differenceInYears(new Date(), new Date(dateStr));
            setValue(`family_members.${index}.age`, age);
        }
    };

    return (
        <div className="space-y-4">
            <div className="flex items-center justify-between border-b pb-2">
                <h3 className="text-lg font-medium">2. Family Member Details</h3>
                <Button
                    type="button"
                    onClick={() => append({
                        full_name: '',
                        relationship: 'Child',
                        gender: 'Male',
                        special_needs_categories: [],
                        is_university_student: false,
                        is_foreign_employee: false
                    })}
                    size="sm"
                    variant="secondary"
                    className="gap-2"
                >
                    <Plus className="h-4 w-4" /> Add Member
                </Button>
            </div>

            <p className="text-sm text-slate-500 mb-2">Please list Name, Gender, DOB, Age, NIC No, and Education, Job, Working Place, <strong>Mahalla for 5 time Prayer</strong> for each child/member here. (Add Spouse first).</p>

            <div className="space-y-4">
                {fields.map((field, index) => (
                    <Card key={field.id} className="relative bg-slate-50 border-slate-200">
                        <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            className="absolute top-2 right-2 text-red-500 hover:text-red-600 hover:bg-red-50"
                            onClick={() => remove(index)}
                        >
                            <Trash2 className="h-4 w-4" />
                        </Button>
                        <CardContent className="pt-6 grid grid-cols-1 md:grid-cols-2 gap-4">

                            <div className="space-y-2">
                                <Label>Full Name</Label>
                                <Input {...register(`family_members.${index}.full_name` as const, { required: "Name required" })} placeholder="Member Name" />
                                {errors.family_members?.[index]?.full_name && <p className="text-red-500 text-xs">Required</p>}
                            </div>

                            <div className="space-y-2">
                                <Label>Relationship</Label>
                                <Select {...register(`family_members.${index}.relationship` as const)}>
                                    <option value="Spouse">Spouse</option>
                                    <option value="Child">Child</option>
                                    <option value="Parent">Parent</option>
                                    <option value="Same Sibling">Same Sibling</option>
                                    <option value="Other">Other</option>
                                </Select>
                            </div>

                            <div className="grid grid-cols-2 gap-2">
                                <div className="space-y-2">
                                    <Label>Date of Birth</Label>
                                    <Input
                                        type="date"
                                        {...register(`family_members.${index}.date_of_birth` as const, {
                                            onChange: (e) => handleDOBChange(index, e.target.value)
                                        })}
                                    />
                                </div>
                                <div className="space-y-2">
                                    <Label>Age</Label>
                                    <Input
                                        readOnly
                                        className="bg-slate-100 text-slate-500"
                                        {...register(`family_members.${index}.age` as const)}
                                    />
                                </div>
                            </div>

                            <div className="space-y-2">
                                <Label>Gender</Label>
                                <Select {...register(`family_members.${index}.gender` as const)}>
                                    <option value="Male">Male</option>
                                    <option value="Female">Female</option>
                                </Select>
                            </div>

                            <div className="space-y-2">
                                <Label>NIC (Optional)</Label>
                                <Input {...register(`family_members.${index}.nic_number` as const)} placeholder="If applicable" />
                            </div>

                            <div className="space-y-2">
                                <Label>Education Level</Label>
                                <Input {...register(`family_members.${index}.education_level` as const)} placeholder="Grade / Degree" />
                            </div>

                            {/* Health Issues */}
                            <div className="col-span-2 space-y-2 p-3 bg-red-50 rounded border border-red-100">
                                <Label className="text-red-900 font-semibold text-sm">Health Issues (if any)</Label>
                                <div className="grid grid-cols-2 gap-2">
                                    {['Diabetes/Sugar', 'Hypertension/High BP', 'Heart Disease', 'Asthma', 'Kidney Disease', 'Cancer', 'Mental Health', 'Other'].map((issue) => (
                                        <label key={issue} className="flex items-center space-x-2 text-sm">
                                            <input
                                                type="checkbox"
                                                value={issue}
                                                {...register(`family_members.${index}.health_issues` as const)}
                                                className="rounded text-red-600 focus:ring-red-500"
                                            />
                                            <span className="text-slate-700">{issue}</span>
                                        </label>
                                    ))}
                                </div>
                            </div>

                            <div className="space-y-2">
                                <Label>Occupation / School</Label>
                                <Input {...register(`family_members.${index}.occupation_or_school` as const)} />
                            </div>

                            <div className="space-y-2">
                                <Label>Workplace / School Address</Label>
                                <Input {...register(`family_members.${index}.workplace_or_school_address` as const)} />
                            </div>

                            <div className="space-y-2 md:col-span-2">
                                <Label>Mahalla for 5 Time Prayer</Label>
                                <Input {...register(`family_members.${index}.mahalla_prayer_location` as const)} placeholder="Mosque Name or Area" />
                            </div>

                        </CardContent>

                        {/* Special Categories Sub-Section per Member (merged from distinct section for easier UI flow) */}
                        <div className="px-6 pb-6 pt-2 border-t border-slate-200">
                            <p className="text-sm font-semibold mb-2 text-slate-700">Special Categories (Tick if applicable)</p>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                {/* Special Needs */}
                                <div className="space-y-2 bg-white p-3 rounded border border-slate-100">
                                    <span className="text-xs font-bold uppercase text-slate-500">Special Needs</span>
                                    <div className="grid grid-cols-2 gap-2">
                                        {['Mental Illness', 'Physical Disability', 'Hearing Impairment', 'Visual Impairment', 'Speech Impairment', 'Chronic Illness', 'Other'].map((need) => (
                                            <label key={need} className="flex items-center space-x-2">
                                                <input
                                                    type="checkbox"
                                                    value={need}
                                                    {...register(`family_members.${index}.special_needs_categories` as const)}
                                                    className="h-3.5 w-3.5 rounded border-slate-300 text-slate-900 focus:ring-slate-400"
                                                />
                                                <span className="text-xs">{need}</span>
                                            </label>
                                        ))}
                                    </div>
                                </div>

                                {/* Uni Student */}
                                <div className="space-y-2 bg-white p-3 rounded border border-slate-100">
                                    <label className="flex items-center space-x-2">
                                        <Checkbox {...register(`family_members.${index}.is_university_student` as const)} />
                                        <span className="text-sm font-bold">University / Tech College Student?</span>
                                    </label>
                                    <Input {...register(`family_members.${index}.university_institute_name` as const)} placeholder="Institute Name" className="h-8 text-xs" />
                                    <div className="grid grid-cols-2 gap-2">
                                        <Input {...register(`family_members.${index}.university_course` as const)} placeholder="Course" className="h-8 text-xs" />
                                        <Input {...register(`family_members.${index}.university_year` as const)} placeholder="Year" className="h-8 text-xs" />
                                    </div>
                                </div>

                                {/* Foreign Employee */}
                                <div className="space-y-2 bg-white p-3 rounded border border-slate-100 md:col-span-2">
                                    <label className="flex items-center space-x-2">
                                        <Checkbox {...register(`family_members.${index}.is_foreign_employee` as const)} />
                                        <span className="text-sm font-bold">Working Abroad (Foreign Employment)?</span>
                                    </label>
                                    <div className="grid grid-cols-2 gap-2">
                                        <Input {...register(`family_members.${index}.foreign_country` as const)} placeholder="Country" className="h-8 text-xs" />
                                        <Input {...register(`family_members.${index}.foreign_contact_number` as const)} placeholder="Contact Number" className="h-8 text-xs" />
                                    </div>
                                </div>
                            </div>
                        </div>

                    </Card>
                ))}
                {fields.length === 0 && (
                    <div className="text-center py-8 text-slate-500 bg-slate-50 rounded-lg border border-dashed border-slate-300">
                        No family members added yet. Click "Add Member" to start.
                    </div>
                )}
            </div>

            <div className="mt-4 space-y-2">
                <Label htmlFor="help_needed_description">If help is needed for the above Special Needs, please specify the type of help:</Label>
                <Input id="help_needed_description" {...useFormContext().register('help_needed_description')} />
            </div>

        </div>
    );
}
