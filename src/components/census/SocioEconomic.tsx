
import { useFormContext } from 'react-hook-form';
import { Input, Label, Select, Checkbox } from '../ui';
import type { HouseholdFormValues } from '../../types';

export function SocioEconomic() {
    const { register } = useFormContext<HouseholdFormValues>();

    return (
        <div className="space-y-4">
            <h3 className="text-lg font-medium border-b pb-2">4. Social & Economic Status</h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">

                <div className="space-y-2">
                    <Label htmlFor="marital_status">Marital Status of Head of Household</Label>
                    <Select id="marital_status" {...register('marital_status')}>
                        <option value="">Select Status</option>
                        <option value="Married">Married</option>
                        <option value="Divorced">Divorced</option>
                        <option value="Widow/Widower">Widow/Widower</option>
                        <option value="Single">Single</option>
                    </Select>
                </div>

                <div className="space-y-2">
                    <Label htmlFor="former_spouse_name">If Divorced/Widowed, name of former spouse</Label>
                    <Input id="former_spouse_name" {...register('former_spouse_name')} />
                </div>

                <div className="space-y-2">
                    <Label htmlFor="housing_status">Housing Status</Label>
                    <Select id="housing_status" {...register('housing_status')}>
                        <option value="">Select Status</option>
                        <option value="Own House">Own House</option>
                        <option value="Rented House">Rented House</option>
                        <option value="Joined/Shared House">Joined/Shared House</option>
                        <option value="Relative's House">Relative's House</option>
                    </Select>
                </div>

                <div className="space-y-2">
                    <Label htmlFor="house_structure">Type of House Structure</Label>
                    <Select id="house_structure" {...register('house_structure')}>
                        <option value="">Select Structure</option>
                        <option value="Stone/Brick House">Stone/Brick House</option>
                        <option value="Tin Sheet/Temporary">Tin Sheet/Temporary</option>
                        <option value="Hut">Hut</option>
                    </Select>
                </div>

                <div className="space-y-2 md:col-span-2">
                    <Label htmlFor="land_details">Land Details</Label>
                    <Input id="land_details" {...register('land_details')} placeholder="Size of land (e.g. 10 Perch). If owning paddy fields, specify size." />
                </div>

            </div>

            <div className="pt-2">
                <p className="text-sm font-medium mb-2">Government Aid</p>
                <div className="flex gap-6">
                    <label className="flex items-center space-x-2">
                        <Checkbox {...register('is_pensioner')} />
                        <span>Pensioner?</span>
                    </label>
                    <label className="flex items-center space-x-2">
                        <Checkbox {...register('is_samurdhi_beneficiary')} />
                        <span>Samurdhi Beneficiary?</span>
                    </label>
                </div>
            </div>
        </div>
    );
}
