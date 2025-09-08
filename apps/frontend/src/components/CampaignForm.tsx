import React, { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import voucherApi from "../api/voucherApi";
import { CreateCampaignDto } from "../types/types";

interface CampaignFormProps {
	onCampaignCreated: () => void;
}

export const CampaignForm: React.FC<CampaignFormProps> = ({
	onCampaignCreated,
}) => {
	const [formData, setFormData] = useState<CreateCampaignDto>({
		name: "",
		prefix: "",
		validFrom: new Date().toISOString().split(".")[0],
		validTo: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000)
			.toISOString()
			.split(".")[0],
		amount: 0,
		currency: "SEK",
	});

	const queryClient = useQueryClient();
	const createMutation = useMutation({
		mutationFn: voucherApi.createCampaign,
		onSuccess: () => {
			queryClient.invalidateQueries({ queryKey: ["campaigns"] });
			alert("Campaign created successfully!");
			onCampaignCreated();
			resetForm();
		},
		onError: (
			error: Error & { response?: { data?: { message?: string } } }
		) => {
			alert(error.response?.data?.message || "Failed to create campaign");
		},
	});

	const handleSubmit = (e: React.FormEvent) => {
		e.preventDefault();
		createMutation.mutate(formData);
	};

	const handleChange = (
		e: React.ChangeEvent<
			HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
		>
	) => {
		const { name, value } = e.target;
		setFormData((prev: CreateCampaignDto) => ({
			...prev,
			[name]:
				name === "voucherCount" || name === "discountValue"
					? Number(value)
					: value,
		}));
	};

	const resetForm = () => {
		setFormData({
			name: "",
			prefix: "",
			validFrom: new Date().toISOString().split(".")[0],
			validTo: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000)
				.toISOString()
				.split(".")[0],
			amount: 0,
			currency: "SEK",
		});
	};

	return (
		<div className='mx-auto max-w-xl lg:max-w-5xl'>
			<div className='bg-white rounded-lg shadow p-6 lg:p-8'>
				<div className='mb-6'>
					<h2 className='text-xl lg:text-2xl font-semibold text-gray-800'>
						Create Campaign
					</h2>
					<p className='text-sm text-gray-600 mt-1'>
						Quickly set up a new voucher campaign.
					</p>
				</div>

				<form onSubmit={handleSubmit} className='space-y-4 lg:space-y-6'>
					<div className='grid gap-4 lg:grid-cols-2'>
						<div>
							<label className='block text-sm font-medium text-gray-700 mb-1'>
								Campaign Name
							</label>
							<input
								type='text'
								name='name'
								placeholder='Interview'
								value={formData.name}
								onChange={handleChange}
								className='w-full rounded border border-gray-300 px-3 py-2 text-gray-800 focus:border-blue-500 focus:ring focus:ring-blue-100'
								required
							/>
						</div>

						<div>
							<label className='block text-sm font-medium text-gray-700 mb-1'>
								Prefix (A–Z, 0–9)
							</label>
							<input
								type='text'
								name='prefix'
								placeholder='HOST2025'
								value={formData.prefix}
								onChange={handleChange}
								pattern='[A-Z0-9]+'
								className='w-full rounded border border-gray-300 px-3 py-2 text-gray-800 focus:border-blue-500 focus:ring focus:ring-blue-100'
								required
							/>
						</div>
					</div>

					<div className='grid gap-4 lg:grid-cols-2'>
						<div>
							<label className='block text-sm font-medium text-gray-700 mb-1'>
								Valid From
							</label>
							<input
								type='datetime-local'
								name='validFrom'
								value={formData.validFrom}
								onChange={handleChange}
								className='w-full rounded border border-gray-300 px-3 py-2 text-gray-800 focus:border-blue-500 focus:ring focus:ring-blue-100'
								required
							/>
						</div>

						<div>
							<label className='block text-sm font-medium text-gray-700 mb-1'>
								Valid To
							</label>
							<input
								type='datetime-local'
								name='validTo'
								value={formData.validTo}
								onChange={handleChange}
								className='w-full rounded border border-gray-300 px-3 py-2 text-gray-800 focus:border-blue-500 focus:ring focus:ring-blue-100'
								required
							/>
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
							disabled={createMutation.isPending}
							className='px-4 py-2 rounded bg-blue-600 text-white hover:bg-blue-700 disabled:opacity-50'>
							{createMutation.isPending ? "Creating..." : "Create Campaign"}
						</button>
					</div>
				</form>
			</div>
		</div>
	);
};
