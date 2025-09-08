import axios from "axios";
import {
	Campaign,
	CreateCampaignDto,
	GenerateVouchersDto,
	PaginatedVouchersResponse,
} from "../types/types";

const API_URL = process.env.REACT_APP_API_URL || "http://localhost:3000";

const api = axios.create({
	baseURL: API_URL,
	headers: {
		"Content-Type": "application/json",
	},
});

const voucherApi = {
	getCampaigns: async (): Promise<Campaign[]> => {
		try {
			const response = await api.get("/campaigns");
			return response.data;
		} catch (error) {
			console.error("Error fetching campaigns:", error);
			throw error;
		}
	},

	createCampaign: async (campaign: CreateCampaignDto): Promise<Campaign> => {
		try {
			const response = await api.post("/campaigns", campaign);
			return response.data;
		} catch (error) {
			console.error("Error creating campaign:", error);
			throw error;
		}
	},

	deleteCampaign: async (id: string): Promise<void> => {
		try {
			await api.delete(`/campaigns/${id}`);
		} catch (error) {
			console.error(`Error deleting campaign ${id}:`, error);
			throw error;
		}
	},

	generateVouchers: async (
		campaignId: string,
		data: GenerateVouchersDto
	): Promise<{ created: number }> => {
		try {
			const response = await api.post(
				`/campaigns/${campaignId}/vouchers/batch`,
				data
			);
			return response.data;
		} catch (error) {
			console.error(
				`Error generating vouchers for campaign ${campaignId}:`,
				error
			);
			throw error;
		}
	},

	getVouchers: async (
		campaignId: string,
		page: number = 1,
		pageSize: number = 100
	): Promise<PaginatedVouchersResponse> => {
		try {
			const response = await api.get(`/campaigns/${campaignId}/vouchers`, {
				params: { page, pageSize },
			});
			return response.data;
		} catch (error) {
			console.error(
				`Error fetching vouchers for campaign ${campaignId}:`,
				error
			);
			throw error;
		}
	},

	downloadVouchersCsv: async (campaignId: string): Promise<Blob> => {
		try {
			const response = await api.get(`/campaigns/${campaignId}/vouchers.csv`, {
				responseType: "blob",
			});
			return response.data;
		} catch (error) {
			console.error(
				`Error downloading vouchers CSV for campaign ${campaignId}:`,
				error
			);
			throw error;
		}
	},
};

export default voucherApi;
