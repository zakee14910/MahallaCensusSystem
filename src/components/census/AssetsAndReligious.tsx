
import { useFormContext } from 'react-hook-form';
import { Input, Label, Select, Checkbox, Textarea } from '../ui';
import type { HouseholdFormValues } from '../../types';

export function AssetsAndReligious() {
    const { register, formState: { errors } } = useFormContext<HouseholdFormValues>();

    return (
        <div className="space-y-6">

            {/* Assets */}
            <div className="space-y-4">
                <h3 className="text-lg font-medium border-b pb-2">4. Assets & Facilities</h3>

                <div className="space-y-2">
                    <p className="text-sm font-medium">Vehicle Details (Tick all that you own)</p>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
                        <label className="flex items-center space-x-2"><Checkbox {...register('has_bicycle')} /> <span>Bicycle</span></label>
                        <label className="flex items-center space-x-2"><Checkbox {...register('has_motorbike')} /> <span>Motorbike</span></label>
                        <label className="flex items-center space-x-2"><Checkbox {...register('has_tuk_tuk')} /> <span>Three-Wheeler</span></label>
                        <label className="flex items-center space-x-2"><Checkbox {...register('has_car_van')} /> <span>Car / Van</span></label>
                        <label className="flex items-center space-x-2"><Checkbox {...register('has_landmaster')} /> <span>Landmaster (2-wheel)</span></label>
                        <label className="flex items-center space-x-2"><Checkbox {...register('has_tractor_4wd')} /> <span>Tractor (4-wheel)</span></label>
                        <label className="flex items-center space-x-2"><Checkbox {...register('has_boat')} /> <span>Boat</span></label>
                    </div>
                </div>

                <div className="space-y-2">
                    <p className="text-sm font-medium">Livestock Details (Enter numbers)</p>
                    <div className="grid grid-cols-3 gap-4">
                        <div>
                            <Label className="text-xs">Goats</Label>
                            <Input type="number" {...register('count_goats', { valueAsNumber: true })} defaultValue={0} />
                        </div>
                        <div>
                            <Label className="text-xs">Cows</Label>
                            <Input type="number" {...register('count_cows', { valueAsNumber: true })} defaultValue={0} />
                        </div>
                        <div>
                            <Label className="text-xs">Chickens</Label>
                            <Input type="number" {...register('count_chickens', { valueAsNumber: true })} defaultValue={0} />
                        </div>
                    </div>
                </div>
            </div>

            {/* Facilities */}
            <div className="space-y-4 pt-2 border-t border-slate-100">
                <p className="text-sm font-medium">Household Facilities</p>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="flex flex-col space-y-2">
                        <Label>Water Facility</Label>
                        <Select {...register('water_source')}>
                            <option value="Pipe Borne">Pipe Borne</option>
                            <option value="Well">Well</option>
                            <option value="Joint Well">Joint Well</option>
                            <option value="None">None</option>
                        </Select>
                    </div>
                    <div className="flex flex-col justify-end space-y-2 pt-6">
                        <label className="flex items-center space-x-2">
                            <Checkbox {...register('has_toilet')} /> <span>Toilet Facility Available</span>
                        </label>
                    </div>
                    <div className="flex flex-col justify-end space-y-2 pt-6">
                        <label className="flex items-center space-x-2">
                            <Checkbox {...register('has_electricity')} /> <span>Electricity Available</span>
                        </label>
                    </div>
                </div>
            </div>

            {/* Religious & General */}
            <div className="space-y-4">
                <h3 className="text-lg font-medium border-b pb-2">5. Religious & General</h3>

                <div className="space-y-2">
                    <p className="text-sm font-medium">Muslim since birth?</p>
                    <div className="flex gap-6">
                        <label className="flex items-center space-x-2">
                            <input type="radio" value="yes" {...register('muslim_since_birth')} className="h-4 w-4 border-slate-300 text-slate-900 focus:ring-slate-400" />
                            <span>Yes</span>
                        </label>
                        <label className="flex items-center space-x-2">
                            <input type="radio" value="no" {...register('muslim_since_birth')} className="h-4 w-4 border-slate-300 text-slate-900 focus:ring-slate-400" />
                            <span>No (Reverted)</span>
                        </label>
                    </div>
                </div>

                <div className="space-y-2">
                    <Label htmlFor="previous_religion">If Reverted, previous religion:</Label>
                    <Input id="previous_religion" {...register('previous_religion')} />
                </div>

                <div className="space-y-2 pt-2">
                    <p className="text-sm font-medium">Qurban (Udhiyah)</p>
                    <label className="flex items-center space-x-2">
                        <Checkbox {...register('perform_qurban_through_mosque')} />
                        <span>If you are performing Qurban, do you wish to do it through the Mosque administration?</span>
                    </label>
                </div>

                <div className="space-y-2">
                    <Label htmlFor="suggestions_needs">Suggestions / Needs</Label>
                    <Textarea id="suggestions_needs" {...register('suggestions_needs')} placeholder="Any essential needs or suggestions you expect from the Mosque administration?" />
                </div>
            </div>

            {/* Declaration */}
            <div className="space-y-4">
                <h3 className="text-lg font-medium border-b pb-2">6. Declaration</h3>
                <label className="flex items-center space-x-2 p-4 bg-slate-50 border border-slate-200 rounded-md">
                    <Checkbox {...register('declaration_confirmed', { required: "You must confirm this declaration" })} />
                    <span className="font-medium text-slate-900">I certify that the information provided above is true and correct.</span>
                </label>
                {errors.declaration_confirmed && <p className="text-red-500 text-xs">Required</p>}

                <div className="max-w-xs">
                    <Label htmlFor="submission_date">Date of Submission</Label>
                    <Input type="date" id="submission_date" {...register('submission_date')} defaultValue={new Date().toISOString().split('T')[0]} />
                </div>
            </div>

        </div>
    );
}
