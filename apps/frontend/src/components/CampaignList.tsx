import React, { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import voucherApi from "../api/voucherApi";
import { Voucher } from "../types/types";
import { VoucherGenerator } from "./VoucherGenerator";

interface CampaignListProps {
	onUpdate: () => void;
}

const CampaignList: React.FC<CampaignListProps> = ({ onUpdate }) => {
	const [selectedCampaign, setSelectedCampaign] = useState<string | null>(null);
	const [currentPage, setCurrentPage] = useState(1);
	const queryClient = useQueryClient();

	const {
		data: campaigns,
		isLoading,
		error,
	} = useQuery({
		queryKey: ["campaigns"],
		queryFn: voucherApi.getCampaigns,
	});

	const { data: vouchers } = useQuery({
		queryKey: ["vouchers", selectedCampaign, currentPage],
		queryFn: () =>
			selectedCampaign
				? voucherApi.getVouchers(selectedCampaign, currentPage)
				: null,
		enabled: !!selectedCampaign,
		placeholderData: (prev) => prev,
		refetchOnWindowFocus: false,
		staleTime: 5_000,
	});

	const deleteMutation = useMutation({
		mutationFn: voucherApi.deleteCampaign,
		onSuccess: () => {
			queryClient.invalidateQueries({ queryKey: ["campaigns"] });
			alert("Campaign deleted successfully!");
			onUpdate();
		},
		onError: (
			error: Error & { response?: { data?: { message?: string } } }
		) => {
			alert(error.response?.data?.message || "Failed to delete campaign");
		},
	});

	const handleDelete = (id: string) => {
		if (window.confirm("Are you sure you want to delete this campaign?")) {
			deleteMutation.mutate(id);
		}
	};

	const handleDownloadCsv = async (campaignId: string) => {
		try {
			const blob = await voucherApi.downloadVouchersCsv(campaignId);
			const url = window.URL.createObjectURL(blob);
			const a = document.createElement("a");
			a.href = url;
			a.download = `vouchers-${campaignId}.csv`;
			document.body.appendChild(a);
			a.click();
			window.URL.revokeObjectURL(url);
			document.body.removeChild(a);
		} catch {
			alert("Failed to download CSV");
		}
	};

	const formatDate = (dateString: string) =>
		new Date(dateString).toLocaleString();

	if (isLoading)
		return (
			<div className='py-4 text-center text-gray-700'>Loading campaigns...</div>
		);
	if (error)
		return (
			<div className='py-4 text-center text-red-600'>
				Error loading campaigns
			</div>
		);
	if (!campaigns?.length)
		return (
			<div className='py-4 text-center text-gray-700'>No campaigns found</div>
		);

	return (
		<div className='space-y-6'>
			<div className='hidden lg:block bg-white rounded-lg shadow'>
				<div className='overflow-x-auto'>
					<table className='w-full text-left'>
						<thead className='bg-gray-50'>
							<tr>
								<th className='p-3 text-sm font-medium text-gray-700'>Name</th>
								<th className='p-3 text-sm font-medium text-gray-700'>
									Prefix
								</th>
								<th className='p-3 text-sm font-medium text-gray-700'>
									Valid Period
								</th>
								<th className='p-3 text-right text-sm font-medium text-gray-700'>
									Actions
								</th>
							</tr>
						</thead>
						<tbody>
							{campaigns.map((campaign) => (
								<React.Fragment key={campaign.id}>
									<tr className='border-t'>
										<td className='p-3'>{campaign.name}</td>
										<td className='p-3'>{campaign.prefix}</td>
										<td className='p-3'>
											<div>{formatDate(campaign.validFrom)}</div>
											<div className='text-gray-500'>to</div>
											<div>{formatDate(campaign.validTo)}</div>
										</td>
										<td className='p-3 text-right'>
											<div className='inline-flex gap-2'>
												<button
													type='button'
													onClick={() =>
														setSelectedCampaign(
															selectedCampaign === campaign.id
																? null
																: campaign.id
														)
													}
													className='px-3 py-1 rounded bg-blue-600 text-white hover:bg-blue-700'>
													{selectedCampaign === campaign.id
														? "Hide Vouchers"
														: "Manage Vouchers"}
												</button>
												<button
													type='button'
													onClick={() => handleDownloadCsv(campaign.id)}
													className='px-3 py-1 rounded bg-emerald-600 text-white hover:bg-emerald-700'>
													Download CSV
												</button>
												<button
													type='button'
													onClick={() => handleDelete(campaign.id)}
													className='px-3 py-1 rounded bg-red-600 text-white hover:bg-red-700'>
													Delete
												</button>
											</div>
										</td>
									</tr>

									{selectedCampaign === campaign.id && (
										<tr>
											<td colSpan={4} className='p-0'>
												<div className='border-t bg-gray-50 p-6'>
													<VoucherGenerator
														campaignId={campaign.id}
														onVouchersGenerated={() => {
															queryClient.invalidateQueries({
																queryKey: ["vouchers", campaign.id],
															});
															setCurrentPage(1);
														}}
													/>

													{vouchers && (
														<div className='mt-6 bg-white rounded-lg shadow'>
															<h3 className='p-4 text-lg font-medium border-b'>
																Campaign Vouchers
															</h3>
															<div className='max-h-[400px] overflow-auto'>
																<table className='w-full text-left'>
																	<thead className='sticky top-0 bg-gray-50'>
																		<tr>
																			<th className='w-12 p-3 border-b'>#</th>
																			<th className='p-3 border-b'>Code</th>
																			<th className='p-3 border-b'>Discount</th>
																			<th className='p-3 border-b'>Currency</th>
																			<th className='p-3 border-b'>Usage</th>
																		</tr>
																	</thead>
																	<tbody>
																		{vouchers.data.map(
																			(v: Voucher, i: number) => (
																				<tr
																					key={v.code}
																					className='hover:bg-gray-50'>
																					<td className='p-3 border-b'>
																						{i +
																							1 +
																							(vouchers.page - 1) *
																								vouchers.pageSize}
																					</td>
																					<td className='p-3 border-b'>
																						{v.code}
																					</td>
																					<td className='p-3 border-b'>
																						{v.discount_type === "percentage"
																							? `${v.discount_value}%`
																							: v.discount_value}
																					</td>
																					<td className='p-3 border-b'>
																						{v.currency}
																					</td>
																					<td className='p-3 border-b'>
																						{v.times_used} / {v.usage_limit}
																					</td>
																				</tr>
																			)
																		)}
																	</tbody>
																</table>
															</div>

															<Pagination
																vouchers={vouchers}
																setCurrentPage={setCurrentPage}
															/>
														</div>
													)}
												</div>
											</td>
										</tr>
									)}
								</React.Fragment>
							))}
						</tbody>
					</table>
				</div>
			</div>

			<div className='lg:hidden space-y-4'>
				{campaigns.map((campaign) => (
					<div key={campaign.id} className='bg-white rounded-lg shadow p-4'>
						<div className='flex items-start justify-between gap-3'>
							<div>
								<div className='font-medium'>{campaign.name}</div>
								<div className='text-sm text-gray-600'>
									Prefix: {campaign.prefix}
								</div>
								<div className='mt-1 text-sm text-gray-600'>
									{formatDate(campaign.validFrom)}{" "}
									<span className='text-gray-400'>to</span>{" "}
									{formatDate(campaign.validTo)}
								</div>
							</div>
							<div className='flex flex-col gap-2'>
								<button
									type='button'
									onClick={() =>
										setSelectedCampaign(
											selectedCampaign === campaign.id ? null : campaign.id
										)
									}
									className='px-3 py-1 rounded bg-blue-600 text-white'>
									{selectedCampaign === campaign.id ? "Hide" : "Manage"}
								</button>
								<button
									type='button'
									onClick={() => handleDownloadCsv(campaign.id)}
									className='px-3 py-1 rounded bg-emerald-600 text-white'>
									CSV
								</button>
								<button
									type='button'
									onClick={() => handleDelete(campaign.id)}
									className='px-3 py-1 rounded bg-red-600 text-white'>
									Delete
								</button>
							</div>
						</div>

						{selectedCampaign === campaign.id && (
							<div className='mt-4 border-t pt-4'>
								<VoucherGenerator
									campaignId={campaign.id}
									onVouchersGenerated={() => {
										queryClient.invalidateQueries({
											queryKey: ["vouchers", campaign.id],
										});
										setCurrentPage(1);
									}}
								/>

								{vouchers && (
									<div className='mt-4'>
										<div className='text-base font-medium mb-2'>
											Campaign Vouchers
										</div>

										<div className='space-y-2'>
											{vouchers.data.map((v: Voucher, i: number) => (
												<div key={v.code} className='rounded border p-3'>
													<div className='flex justify-between'>
														<span className='text-sm text-gray-600'>
															#{i + 1 + (vouchers.page - 1) * vouchers.pageSize}
														</span>
														<span className='font-mono'>{v.code}</span>
													</div>
													<div className='mt-1 text-sm text-gray-700'>
														Discount:{" "}
														<span className='font-medium'>
															{v.discount_type === "percentage"
																? `${v.discount_value}%`
																: v.discount_value}
														</span>
													</div>
													<div className='text-sm text-gray-700'>
														Currency: {v.currency}
													</div>
													<div className='text-sm text-gray-700'>
														Usage: {v.times_used} / {v.usage_limit}
													</div>
												</div>
											))}
										</div>

										<Pagination
											vouchers={vouchers}
											setCurrentPage={setCurrentPage}
										/>
									</div>
								)}
							</div>
						)}
					</div>
				))}
			</div>
		</div>
	);
};

const Pagination = ({
	vouchers,
	setCurrentPage,
}: {
	vouchers: {
		page: number;
		pageSize: number;
		total: number;
	};
	setCurrentPage: (p: number) => void;
}) => {
	return (
		<div className='mt-4 border-t bg-gray-50 p-4 rounded-b-lg'>
			<div className='flex flex-col items-center gap-3'>
				<div className='text-sm text-gray-600'>
					Showing {(vouchers.page - 1) * vouchers.pageSize + 1} to{" "}
					{Math.min(vouchers.page * vouchers.pageSize, vouchers.total)} of{" "}
					{vouchers.total} vouchers
				</div>

				<div className='flex items-center gap-2'>
					<button
						type='button'
						onClick={() => setCurrentPage(1)}
						disabled={vouchers.page <= 1}
						className='px-2 py-1 text-gray-700 hover:text-blue-600 disabled:text-gray-400'>
						⟪ First
					</button>
					<button
						type='button'
						onClick={() => setCurrentPage(vouchers.page - 1)}
						disabled={vouchers.page <= 1}
						className='px-2 py-1 text-gray-700 hover:text-blue-600 disabled:text-gray-400'>
						← Prev
					</button>

					<span className='text-sm text-gray-600'>Page</span>
					<input
						type='text'
						inputMode='numeric'
						pattern='[0-9]*'
						min='1'
						max={Math.ceil(vouchers.total / vouchers.pageSize)}
						value={vouchers.page}
						onKeyDown={(e) => {
							if (e.key === "Enter") {
								e.preventDefault();
								const page = parseInt(
									(e.currentTarget as HTMLInputElement).value
								);
								if (
									page >= 1 &&
									page <= Math.ceil(vouchers.total / vouchers.pageSize)
								) {
									setCurrentPage(page);
								}
							}
						}}
						onChange={(e) => {
							const page = parseInt(e.target.value);
							if (
								page >= 1 &&
								page <= Math.ceil(vouchers.total / vouchers.pageSize)
							) {
								setCurrentPage(page);
							}
						}}
						className='w-14 rounded border px-2 py-1 text-center text-sm'
					/>
					<span className='text-sm text-gray-600'>
						of {Math.ceil(vouchers.total / vouchers.pageSize)}
					</span>

					<button
						type='button'
						onClick={() => setCurrentPage(vouchers.page + 1)}
						disabled={
							vouchers.page >= Math.ceil(vouchers.total / vouchers.pageSize)
						}
						className='px-2 py-1 text-gray-700 hover:text-blue-600 disabled:text-gray-400'>
						Next →
					</button>
					<button
						type='button'
						onClick={() =>
							setCurrentPage(Math.ceil(vouchers.total / vouchers.pageSize))
						}
						disabled={
							vouchers.page >= Math.ceil(vouchers.total / vouchers.pageSize)
						}
						className='px-2 py-1 text-gray-700 hover:text-blue-600 disabled:text-gray-400'>
						Last ⟫
					</button>
				</div>
			</div>
		</div>
	);
};

export default CampaignList;
