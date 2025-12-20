import { useEffect } from 'react';
import { useFormContext } from 'react-hook-form';
import { Input, Label, Select, Textarea } from '../ui';
import type { HouseholdFormValues } from '../../types';
import { differenceInYears } from 'date-fns';

export function HeadOfHousehold() {
    const { register, formState: { errors }, watch, setValue } = useFormContext<HouseholdFormValues>();
    const dob = watch('date_of_birth');

    useEffect(() => {
        if (dob) {
            const age = differenceInYears(new Date(), new Date(dob));
            setValue('age', age);
        }
    }, [dob, setValue]);

    return (
        <div className="space-y-4">
            <h3 className="text-lg font-medium border-b pb-2">1. Head of Household Details</h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                    <Label htmlFor="head_full_name">Full Name of Head of Family</Label>
                    <Input id="head_full_name" {...register('head_full_name', { required: "Name is required" })} />
                    {errors.head_full_name && <p className="text-red-500 text-xs">{errors.head_full_name.message}</p>}
                </div>

                <div className="space-y-2">
                    <Label htmlFor="gs_division">GS Division</Label>
                    <Input id="gs_division" {...register('gs_division', { required: "GS Division is required" })} />
                    {errors.gs_division && <p className="text-red-500 text-xs">{errors.gs_division.message}</p>}
                </div>

                <div className="space-y-2">
                    <Label htmlFor="nic_number">National Identity Card (NIC) No</Label>
                    <Input id="nic_number" {...register('nic_number', { required: "NIC is required" })} />
                    {errors.nic_number && <p className="text-red-500 text-xs">{errors.nic_number.message}</p>}
                </div>

                <div className="space-y-2">
                    <Label htmlFor="gender">Gender</Label>
                    <Select id="gender" {...register('gender', { required: "Gender is required" })}>
                        <option value="">Select Gender</option>
                        <option value="Male">Male</option>
                        <option value="Female">Female</option>
                    </Select>
                    {errors.gender && <p className="text-red-500 text-xs">{errors.gender.message}</p>}
                </div>

                <div className="grid grid-cols-2 gap-2">
                    <div className="space-y-2">
                        <Label htmlFor="date_of_birth">Date of Birth</Label>
                        <Input type="date" id="date_of_birth" {...register('date_of_birth', { required: "DOB is required" })} />
                        {errors.date_of_birth && <p className="text-red-500 text-xs">{errors.date_of_birth.message}</p>}
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="age">Age</Label>
                        <Input id="age" {...register('age')} readOnly className="bg-slate-50 text-slate-500" />
                    </div>
                </div>

                <div className="space-y-2">
                    <Label htmlFor="continent">Continent/Area</Label>
                    <Select id="continent" {...register('continent')}>
                        <option value="">Select Area</option>
                        <option value="1">1</option>
                        <option value="2">2</option>
                        <option value="3">3</option>
                        <option value="4">4</option>
                        <option value="5">5</option>
                        <option value="6">6</option>
                    </Select>
                </div>

                <div className="space-y-2">
                    <Label htmlFor="phone_primary">Phone Number (WhatsApp/Primary)</Label>
                    <Input id="phone_primary" {...register('phone_primary', { required: "Phone is required" })} />
                    {errors.phone_primary && <p className="text-red-500 text-xs">{errors.phone_primary.message}</p>}
                </div>

                <div className="space-y-2">
                    <Label htmlFor="phone_secondary">Secondary Phone Number</Label>
                    <Input id="phone_secondary" {...register('phone_secondary')} />
                </div>

                <div className="space-y-2">
                    <Label htmlFor="education_level">Educational Qualification</Label>
                    <Select id="education_level" {...register('education_level')}>
                        <option value="">Select Level</option>
                        <option value="O/L">G.C.E O/L</option>
                        <option value="A/L">G.C.E A/L</option>
                        <option value="Diploma">Diploma</option>
                        <option value="Degree">Degree</option>
                        <option value="None">None</option>
                        <option value="Other">Other</option>
                    </Select>
                </div>

                <div className="space-y-2">
                    <Label htmlFor="main_occupation">Main Occupation</Label>
                    <Input id="main_occupation" {...register('main_occupation')} />
                </div>
            </div>

            {/* Monthly Income Range */}
            <div className="space-y-2">
                <Label htmlFor="monthly_income_range">Monthly Income Range</Label>
                <Select id="monthly_income_range" {...register('monthly_income_range')}>
                    <option value="">Select Income Range</option>
                    <option value="Less than 15,000">Less than 15,000</option>
                    <option value="15,000 - 30,000">15,000 - 30,000</option>
                    <option value="30,000 - 45,000">30,000 - 45,000</option>
                    <option value="45,000 - 60,000">45,000 - 60,000</option>
                    <option value="Above 60,000">Above 60,000</option>
                </Select>
            </div>

            {/* Bank Account Details for Emergency Relief */}
            <div className="space-y-3 p-4 bg-blue-50 rounded-lg border border-blue-200 mt-4">
                <h3 className="font-semibold text-blue-900 text-sm">Bank Account Details (For Emergency Relief)</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                        <Label htmlFor="bank_account_name">Account Holder Name</Label>
                        <Input id="bank_account_name" {...register('bank_account_name')} placeholder="Full name as per bank" />
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="bank_account_number">Account Number</Label>
                        <Input id="bank_account_number" {...register('bank_account_number')} placeholder="Account number" />
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="bank_name">Bank Name</Label>
                        <Input id="bank_name" {...register('bank_name')} placeholder="e.g., Bank of Ceylon" />
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="bank_branch">Branch</Label>
                        <Input id="bank_branch" {...register('bank_branch')} placeholder="Branch name" />
                    </div>
                </div>
            </div>

            <div className="space-y-2">
                <Label htmlFor="address">Address</Label>
                <Textarea id="address" {...register('address', { required: "Address is required" })} />
                {errors.address && <p className="text-red-500 text-xs">{errors.address.message}</p>}
            </div>

            <div className="space-y-2">
                <Label htmlFor="workplace_address">Workplace Address</Label>
                <Textarea id="workplace_address" rows={2} {...register('workplace_address')} />
            </div>

        </div>
    );
}
