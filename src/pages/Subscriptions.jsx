import React, { useState, useEffect } from "react";
import toast from "react-hot-toast";
import { FiEdit2, FiTrash2 } from "react-icons/fi";
import { cust1 } from "../assets";
import { subscriptionService } from "../services";

const Subscriptions = () => {
  const [plans, setPlans] = useState([]);
  const [subscribers, setSubscribers] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingPlan, setEditingPlan] = useState(null);
  const [newPlan, setNewPlan] = useState({ name: "", price: "" });

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setIsLoading(true);
    try {
      const [plansData, subscribersData] = await Promise.all([
        subscriptionService.getPlans(),
        subscriptionService.getSubscribers(),
      ]);

      if (plansData) {
        setPlans(
          plansData.map((p) => ({
            id: p.id,
            name: p.name,
            price: p.price,
          })),
        );
      }

      if (subscribersData) {
        setSubscribers(
          subscribersData.map((s) => ({
            id: s.id,
            name: s.customer?.name || s.name || "Unknown",
            email: s.customer?.email || s.email || "",
            platform: s.platform || "IOS",
            planName: s.plan?.name || "Free",
            lifetimeValue: `$${s.lifetime_value || 0}`,
            startDate: s.start_date
              ? new Date(s.start_date).toLocaleDateString("en-US", {
                  month: "short",
                  day: "numeric",
                  year: "numeric",
                })
              : "-",
            nextBillingDate: s.next_billing_date
              ? new Date(s.next_billing_date).toLocaleDateString("en-US", {
                  month: "short",
                  day: "numeric",
                  year: "numeric",
                })
              : "-",
            status: s.status || "Active",
            profile: s.customer?.avatar_url || cust1,
          })),
        );
      }
    } catch (err) {
      console.error("Error loading data:", err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleAddPlan = async () => {
    if (newPlan.name && newPlan.price) {
      try {
        if (editingPlan) {
          await subscriptionService.updatePlan(editingPlan.id, {
            name: newPlan.name,
            price: parseFloat(newPlan.price),
          });
        } else {
          await subscriptionService.createPlan({
            name: newPlan.name,
            price: parseFloat(newPlan.price),
          });
        }
        await loadData();
        toast.success(
          editingPlan
            ? "Plan updated successfully!"
            : "Plan created successfully!",
        );
        setNewPlan({ name: "", price: "" });
        setEditingPlan(null);
        setIsModalOpen(false);
      } catch (err) {
        console.error("Error saving plan:", err);
        toast.error("Error saving plan");
      }
    }
  };

  const handleEditPlan = (plan) => {
    setEditingPlan(plan);
    setNewPlan({ name: plan.name, price: plan.price.toString() });
    setIsModalOpen(true);
  };

  const handleDeletePlan = async (id) => {
    if (window.confirm("Are you sure you want to delete this plan?")) {
      try {
        await subscriptionService.deletePlan(id);
        await loadData();
        toast.success("Plan deleted successfully!");
      } catch (err) {
        console.error("Error deleting plan:", err);
        toast.error("Error deleting plan");
      }
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case "Active":
        return "text-green-500";
      case "Expired":
        return "text-orange-500";
      case "Past Due":
        return "text-blue-600";
      case "Cancelled":
        return "text-red-500";
      default:
        return "text-gray-500";
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#0A1857]"></div>
      </div>
    );
  }

  return (
    <div className="w-full">
      {/* Header */}
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-xl font-medium text-[#0A1857] font-[Inter]">
          Subscription Plans
        </h1>
        <button
          onClick={() => setIsModalOpen(true)}
          className="bg-[#0A1857] text-white px-4 py-2 rounded-full text-sm font-medium hover:bg-[#0A1857]/90 transition-colors"
        >
          + Add Subscription
        </button>
      </div>

      {/* Subscription Plans Cards */}
      <div className="space-y-3 mb-8">
        {plans.map((plan) => (
          <div
            key={plan.id}
            className="bg-[#0A1857] text-white rounded-xl px-6 py-4 flex items-center justify-between"
          >
            <div className="flex items-center gap-8">
              <span className="font-medium text-lg min-w-[100px]">
                {plan.name}
              </span>
              <span className="text-2xl font-semibold">${plan.price}</span>
            </div>
            <div className="flex items-center gap-3">
              <button
                onClick={() => handleEditPlan(plan)}
                className="w-9 h-9 rounded-full bg-white/20 flex items-center justify-center hover:bg-white/30 transition-colors"
              >
                <FiEdit2 className="text-white text-lg" />
              </button>
              <button
                onClick={() => handleDeletePlan(plan.id)}
                className="w-9 h-9 rounded-full bg-white/20 flex items-center justify-center hover:bg-white/30 transition-colors"
              >
                <FiTrash2 className="text-white text-lg" />
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Subscribers List */}
      <h2 className="text-lg font-medium text-[#0A1857] font-[Inter] mb-4">
        Subscribers List
      </h2>

      {subscribers.length === 0 ? (
        <div className="bg-white rounded-[20px] shadow-[0_8px_30px_rgb(0,0,0,0.04)] p-8 text-center text-gray-400">
          No subscribers yet
        </div>
      ) : (
        <div className="bg-white rounded-[20px] shadow-[0_8px_30px_rgb(0,0,0,0.04)] overflow-hidden">
          <div className="overflow-x-auto no-scrollbar">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="font-[Inter] text-nowrap text-[#0A1857] text-[11px] tracking-wider border-b border-[#F1F1F5]">
                  <th className="px-4 py-4 font-medium">User Name</th>
                  <th className="px-4 py-4 font-medium">Email</th>
                  <th className="px-4 py-4 font-medium">Platform</th>
                  <th className="px-4 py-4 font-medium">Plan Name</th>
                  <th className="px-4 py-4 font-medium">Lifetime Value</th>
                  <th className="px-4 py-4 font-medium">Start Date</th>
                  <th className="px-4 py-4 font-medium">Next Billing Date</th>
                  <th className="px-4 py-4 font-medium">Status ▼</th>
                  <th className="px-4 py-4 font-medium">Actions</th>
                </tr>
              </thead>
              <tbody className="font-[Inter] text-nowrap divide-y divide-gray-50">
                {subscribers.map((subscriber) => (
                  <tr
                    key={subscriber.id}
                    className="hover:bg-gray-50/50 transition-colors border-b border-[#F1F1F5]"
                  >
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <img
                          src={subscriber.profile}
                          alt={subscriber.name}
                          className="w-7 h-7 rounded-full object-cover"
                        />
                        <span className="text-[11px] text-[#0A1857]">
                          {subscriber.name}
                        </span>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-[11px] text-blue-500 underline">
                      {subscriber.email}
                    </td>
                    <td className="px-4 py-3 text-[11px] text-[#0A1857]">
                      {subscriber.platform}
                    </td>
                    <td className="px-4 py-3 text-[11px] text-[#0A1857]">
                      {subscriber.planName}
                    </td>
                    <td className="px-4 py-3 text-[11px] text-[#0A1857]">
                      {subscriber.lifetimeValue}
                    </td>
                    <td className="px-4 py-3 text-[11px] text-[#0A1857]">
                      {subscriber.startDate}
                    </td>
                    <td className="px-4 py-3 text-[11px] text-[#0A1857]">
                      {subscriber.nextBillingDate}
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`text-[11px] font-medium ${getStatusColor(
                          subscriber.status,
                        )}`}
                      >
                        {subscriber.status}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <button className="text-[#0A1857] hover:text-[#0A1857]/70 transition-colors">
                          <FiEdit2 className="text-sm" />
                        </button>
                        <button className="text-[#0A1857] hover:text-red-500 transition-colors">
                          <FiTrash2 className="text-sm" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Add Subscription Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white rounded-2xl p-8 w-full max-w-md mx-4">
            <h2 className="text-xl font-semibold text-[#0A1857] text-center mb-6">
              {editingPlan ? "Edit Subscription" : "Add Subscription"}
            </h2>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-[#0A1857] mb-2">
                  Subscription Name
                </label>
                <input
                  type="text"
                  value={newPlan.name}
                  onChange={(e) =>
                    setNewPlan({ ...newPlan, name: e.target.value })
                  }
                  placeholder="ABC"
                  className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0A1857]/20 focus:border-[#0A1857]"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-[#0A1857] mb-2">
                  Price
                </label>
                <input
                  type="text"
                  value={newPlan.price}
                  onChange={(e) =>
                    setNewPlan({ ...newPlan, price: e.target.value })
                  }
                  placeholder="$$$"
                  className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0A1857]/20 focus:border-[#0A1857]"
                />
              </div>
            </div>

            <div className="mt-8 space-y-3">
              <button
                onClick={handleAddPlan}
                className="w-full bg-[#0A1857] text-white py-3 rounded-full font-medium hover:bg-[#0A1857]/90 transition-colors"
              >
                {editingPlan ? "Update Subscription" : "Add Subscription"}
              </button>
              <button
                onClick={() => {
                  setIsModalOpen(false);
                  setNewPlan({ name: "", price: "" });
                  setEditingPlan(null);
                }}
                className="w-full bg-gray-100 text-[#0A1857] py-3 rounded-full font-medium hover:bg-gray-200 transition-colors"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Subscriptions;
