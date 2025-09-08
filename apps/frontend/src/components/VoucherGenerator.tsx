import React, { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import voucherApi from "../api/voucherApi";
import { GenerateVouchersDto } from "../types/types";

interface VoucherGeneratorProps {
	campaignId: string;
	onVouchersGenerated: () => void;
}

export const VoucherGenerator: React.FC<VoucherGeneratorProps> = ({
	campaignId,
	onVouchersGenerated,
}) => {
	const [formData, setFormData] = useState<GenerateVouchersDto>({
		count: 1,
		discount_type: "percentage",
		discount_value: 1,
		usage_limit: 1,
		currency: "SEK",
	});

	const generateMutation = useMutation({
		mutationFn: (data: GenerateVouchersDto) =>
			voucherApi.generateVouchers(campaignId, data),
		onSuccess: (data) => {
			alert(`Successfully generated ${data.created} vouchers!`);
			onVouchersGenerated();
			resetForm();
		},
		onError: (
			error: Error & { response?: { data?: { message?: string } } }
		) => {
			alert(error.response?.data?.message || "Failed to generate vouchers");
		},
	});

	const handleSubmit = (e: React.FormEvent) => {
		e.preventDefault();
		generateMutation.mutate(formData);
	};

	const handleChange = (
		e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
	) => {
		const { name, value } = e.target;
		setFormData((prev: GenerateVouchersDto) => ({
			...prev,
			[name]: ["count", "discount_value", "usage_limit"].includes(name)
				? Number(value)
				: value,
		}));
	};

	const handleKeyDown = (e: React.KeyboardEvent) => {
		if (e.key === "Enter" && e.target instanceof HTMLInputElement) {
			e.preventDefault(); // Prevent form submission on Enter
		}
	};

	const resetForm = () => {
		setFormData({
			count: 1,
			discount_type: "percentage",
			discount_value: 10,
			usage_limit: 1,
			currency: "SEK",
		});
	};

	return (
		<div className='bg-white rounded-lg shadow p-6 lg:p-8 mb-8'>
			<div className='mb-4'>
				<h3 className='text-lg lg:text-xl font-semibold text-gray-800'>
					Generate Vouchers
				</h3>
				<p className='text-sm text-gray-600 mt-1'>
					Choose quantity, discount, and usage settings for this campaign.
				</p>
			</div>

			<form onSubmit={handleSubmit} className='space-y-4'>
				<div className='grid gap-4 lg:grid-cols-2'>
					<div>
						<label className='block text-sm font-medium text-gray-700 mb-1'>
							Number of vouchers
						</label>
						<input
							type='number'
							name='count'
							value={formData.count}
							onChange={handleChange}
							onKeyDown={handleKeyDown}
							min='1'
							max='111111'
							required
							className='w-full rounded border border-gray-300 px-3 py-2 text-gray-800 focus:border-blue-500 focus:ring focus:ring-blue-100'
						/>
						<p className='mt-1 text-xs text-gray-500'>
							Max 111,111 vouchers per batch.
						</p>
					</div>

					<div>
						<label className='block text-sm font-medium text-gray-700 mb-1'>
							Discount type
						</label>
						<select
							name='discount_type'
							value={formData.discount_type}
							onChange={handleChange}
							className='w-full rounded border border-gray-300 px-3 py-2 text-gray-800 focus:border-blue-500 focus:ring focus:ring-blue-100'>
							<option value='percentage'>Percentage</option>
							<option value='fixed'>Fixed Amount</option>
						</select>
					</div>

					<div>
						<label className='block text-sm font-medium text-gray-700 mb-1'>
							Discount value
						</label>
						<input
							type='number'
							name='discount_value'
							value={formData.discount_value}
							onChange={handleChange}
							onKeyDown={handleKeyDown}
							min='0'
							step={formData.discount_type === "percentage" ? "1" : "1"}
							max={
								formData.discount_type === "percentage" ? "100" : "999999.99"
							}
							required
							className='w-full rounded border border-gray-300 px-3 py-2 text-gray-800 focus:border-blue-500 focus:ring focus:ring-blue-100'
						/>
					</div>

					<div>
						<label className='block text-sm font-medium text-gray-700 mb-1'>
							Usage limit
						</label>
						<input
							type='number'
							name='usage_limit'
							value={formData.usage_limit}
							onChange={handleChange}
							onKeyDown={handleKeyDown}
							min='1'
							required
							className='w-full rounded border border-gray-300 px-3 py-2 text-gray-800 focus:border-blue-500 focus:ring focus:ring-blue-100'
						/>
					</div>

					<div className='lg:col-span-1'>
						<label className='block text-sm font-medium text-gray-700 mb-1'>
							Currency
						</label>
						<select
							name='currency'
							value={formData.currency}
							onChange={handleChange}
							required
							className='w-full rounded border border-gray-300 px-3 py-2 text-gray-800 focus:border-blue-500 focus:ring focus:ring-blue-100'>
							<option value='SEK'>SEK</option>
							<option value='EUR'>EUR</option>
							<option value='DKK'>DKK</option>
							<option value='NOK'>NOK</option>
							<option value='PLN'>PLN</option>
						</select>
					</div>
				</div>

				<div className='flex flex-col-reverse gap-3 sm:flex-row sm:justify-end pt-2'>
					<button
						type='button'
						onClick={resetForm}
						className='px-4 py-2 rounded border border-gray-300 text-gray-700 hover:bg-gray-50'>
						Reset
					</button>
					<button
						type='submit'
						disabled={generateMutation.isPending}
						className='px-4 py-2 rounded bg-blue-600 text-white hover:bg-blue-700 disabled:opacity-50'>
						{generateMutation.isPending ? "Generating..." : "Generate Vouchers"}
					</button>
				</div>
			</form>
		</div>
	);
};
