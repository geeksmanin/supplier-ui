import React from 'react';
import { DataTable } from '@geeksman/core-ui';
import { Plus, Activity } from 'lucide-react';
import { styles } from './OrganisationList.desktop.styles';
import { OrganisationRewardsTab } from './OrganisationRewardsTab';
import { MaxxSyncButton } from '../MaxxSyncButton';

export const Organisation360DataTabs: React.FC<any> = (p) => {
  const {
    selectedOrg, activeTab, loading, fetchData, fetchOrgSubscriptions,
    productsMap, leadsMap, agenciesMap, activitiesMap,
    salesOrders, salesOrdersLoading, fetchSalesOrders,
    salesChallans, salesChallansLoading, fetchSalesChallans,
    salesInvoices, salesInvoicesLoading, fetchSalesInvoices,
    ledgerLines, ledgerLoading, fetchLedgerLines,
    stockLedgerEntries, stockLedgerSummary, stockLedgerLoading, fetchStockLedger,
    productsColumns, leadsColumns, agenciesColumns,
    salesOrdersColumns, salesChallansColumns, salesInvoicesColumns, ledgerColumns, stockLedgerColumns,
    productsSearch, setProductsSearch, productsPage, setProductsPage, productsPageSize, setProductsPageSize,
    leadsSearch, setLeadsSearch, leadsPage, setLeadsPage, leadsPageSize, setLeadsPageSize,
    agenciesSearch, setAgenciesSearch, agenciesPage, setAgenciesPage, agenciesPageSize, setAgenciesPageSize,
    salesOrdersSearch, setSalesOrdersSearch, salesOrdersPage, setSalesOrdersPage, salesOrdersPageSize, setSalesOrdersPageSize,
    salesChallansSearch, setSalesChallansSearch, salesChallansPage, setSalesChallansPage, salesChallansPageSize, setSalesChallansPageSize,
    salesInvoicesSearch, setSalesInvoicesSearch, salesInvoicesPage, setSalesInvoicesPage, salesInvoicesPageSize, setSalesInvoicesPageSize,
    ledgerSearch, setLedgerSearch, ledgerPage, setLedgerPage, ledgerPageSize, setLedgerPageSize,
    stockLedgerSearch, setStockLedgerSearch, stockLedgerPage, setStockLedgerPage, stockLedgerPageSize, setStockLedgerPageSize,
    onNavigate,
  } = p;

  return (
    <>
              {/* PRODUCT SUBSCRIPTION TAB */}
              {activeTab === 'products' && (
                <div style={styles.flexColGap15} className="fade-in">
                  <div style={styles.tableCard}>
                    <div style={styles.innerPadBox}>
                      <DataTable
                        columns={productsColumns}
                        data={productsMap[selectedOrg.id] || []}
                        searchVal={productsSearch}
                        setSearchVal={setProductsSearch}
                        pageSize={productsPageSize}
                        setPageSize={setProductsPageSize}
                        currentPage={productsPage}
                        setCurrentPage={setProductsPage}
                        totalItems={(productsMap[selectedOrg.id] || []).length}
                        loading={loading}
                        onRowClick={(row) => {
                          if (row?.id) window.location.hash = `/subscriptions/${row.id}/edit`;
                        }}
                        onRefresh={() => {
                          fetchData();
                          if (selectedOrg?.id && fetchOrgSubscriptions) {
                            fetchOrgSubscriptions(selectedOrg.id);
                          }
                        }}
                        actionButton={
                          <button
                            onClick={() => {
                              window.location.hash = `/subscriptions/new?customerId=${selectedOrg.id}&customerName=${encodeURIComponent(selectedOrg.name || '')}`;
                            }}
                            style={styles.tabActionBtn}
                          >
                            <Plus size={16} /> Assign Product
                          </button>
                        }
                      />
                    </div>
                  </div>

                </div>
              )}

              {/* REWARD POINTS TAB */}
              {activeTab === 'rewards' && (
                <div style={styles.tableCard} className="fade-in">
                  <div style={styles.innerPadBox}>
                    <OrganisationRewardsTab
                      organisationId={selectedOrg.id}
                      organisationName={selectedOrg.name}
                    />
                  </div>
                </div>
              )}

              {/* LEADS TAB */}
              {activeTab === 'leads' && (
                <div style={styles.tableCard} className="fade-in">
                  <div style={styles.innerPadBox}>
                    <DataTable
                      columns={leadsColumns}
                      onRowClick={(row: any) => row?.id && onNavigate(`/lead-details/${row.id}`)}
                      data={leadsMap[selectedOrg.id] || []}
                      searchVal={leadsSearch}
                      setSearchVal={setLeadsSearch}
                      pageSize={leadsPageSize}
                      setPageSize={setLeadsPageSize}
                      currentPage={leadsPage}
                      setCurrentPage={setLeadsPage}
                      totalItems={(leadsMap[selectedOrg.id] || []).length}
                      loading={loading}
                      onRefresh={fetchData}
                    />
                  </div>
                </div>
              )}

              {/* COMPANY / AGENCY TAB */}
              {activeTab === 'agencies' && (
                <div style={styles.tableCard} className="fade-in">
                  <div style={styles.innerPadBox}>
                    <DataTable
                      columns={agenciesColumns}
                      onRowClick={(row: any) => row?.id && onNavigate(`/contacts-organisations/${row.id}/360`)}
                      data={agenciesMap[selectedOrg.id] || []}
                      searchVal={agenciesSearch}
                      setSearchVal={setAgenciesSearch}
                      pageSize={agenciesPageSize}
                      setPageSize={setAgenciesPageSize}
                      currentPage={agenciesPage}
                      setCurrentPage={setAgenciesPage}
                      totalItems={(agenciesMap[selectedOrg.id] || []).length}
                      loading={loading}
                      onRefresh={fetchData}
                    />
                  </div>
                </div>
              )}

              {/* SALES ORDERS TAB */}
              {activeTab === 'sales_orders' && (
                <div style={styles.tableCard} className="fade-in">
                  <div style={styles.innerPadBox}>
                    <DataTable
                      columns={salesOrdersColumns}
                      data={salesOrders}
                      searchVal={salesOrdersSearch}
                      setSearchVal={setSalesOrdersSearch}
                      pageSize={salesOrdersPageSize}
                      setPageSize={setSalesOrdersPageSize}
                      currentPage={salesOrdersPage}
                      setCurrentPage={setSalesOrdersPage}
                      totalItems={salesOrders.length}
                      loading={salesOrdersLoading}
                      onRefresh={fetchSalesOrders}
                      onRowClick={(row) => onNavigate(`/sales-orders/${row.id}`)}
                      actionButton={
                        <MaxxSyncButton
                          accountId={selectedOrg?.internal_code || selectedOrg?.code || selectedOrg?.id}
                          onSyncTriggered={fetchSalesOrders}
                        />
                      }
                    />
                  </div>
                </div>
              )}

              {/* SALES CHALLANS TAB */}
              {activeTab === 'sales_challans' && (
                <div style={styles.tableCard} className="fade-in">
                  <div style={styles.innerPadBox}>
                    <DataTable
                      columns={salesChallansColumns}
                      onRowClick={(row: any) => row?.id && onNavigate(`/sales-challans/${row.id}`)}
                      data={salesChallans}
                      searchVal={salesChallansSearch}
                      setSearchVal={setSalesChallansSearch}
                      pageSize={salesChallansPageSize}
                      setPageSize={setSalesChallansPageSize}
                      currentPage={salesChallansPage}
                      setCurrentPage={setSalesChallansPage}
                      totalItems={salesChallans.length}
                      loading={salesChallansLoading}
                      onRefresh={fetchSalesChallans}
                    />
                  </div>
                </div>
              )}

              {/* SALES INVOICES TAB */}
              {activeTab === 'sales_invoices' && (
                <div style={styles.tableCard} className="fade-in">
                  <div style={styles.innerPadBox}>
                    <DataTable
                      columns={salesInvoicesColumns}
                      onRowClick={(row: any) => row?.id && onNavigate(`/sales-invoices/${row.id}`)}
                      data={salesInvoices}
                      searchVal={salesInvoicesSearch}
                      setSearchVal={setSalesInvoicesSearch}
                      pageSize={salesInvoicesPageSize}
                      setPageSize={setSalesInvoicesPageSize}
                      currentPage={salesInvoicesPage}
                      setCurrentPage={setSalesInvoicesPage}
                      totalItems={salesInvoices.length}
                      loading={salesInvoicesLoading}
                      onRefresh={fetchSalesInvoices}
                    />
                  </div>
                </div>
              )}

              {/* PARTY LEDGER TAB */}
              {activeTab === 'party_ledger' && (
                <div style={styles.tableCard} className="fade-in">
                  <div style={styles.innerPadBox}>
                    <DataTable
                      columns={ledgerColumns}
                      onRowClick={() => {}}
                      data={ledgerLines}
                      searchVal={ledgerSearch}
                      setSearchVal={setLedgerSearch}
                      pageSize={ledgerPageSize}
                      setPageSize={setLedgerPageSize}
                      currentPage={ledgerPage}
                      setCurrentPage={setLedgerPage}
                      totalItems={ledgerLines.length}
                      loading={ledgerLoading}
                      onRefresh={fetchLedgerLines}
                    />
                  </div>
                </div>
              )}

              {/* STOCK / CONTAINER LEDGER TAB */}
              {activeTab === 'stock_ledger' && (
                <div style={styles.tableCard} className="fade-in">
                  <div style={styles.innerPadBox}>
                    {/* Summary KPI Cards */}
                    <div style={styles.kpiGrid4Col}>
                      <div style={styles.kpiBoxGray}>
                        <div style={styles.kpiLabelGray}>OPENING HOLDING</div>
                        <div style={styles.kpiValDark}>
                          {stockLedgerSummary?.opening_balance_qty || 0} <span style={styles.kpiUnitText}>Containers</span>
                        </div>
                      </div>
                      <div style={styles.kpiBoxRed}>
                        <div style={styles.kpiLabelRed}>TOTAL ISSUED (DR)</div>
                        <div style={styles.kpiValRed}>
                          +{stockLedgerSummary?.total_debit_qty || 0}
                        </div>
                      </div>
                      <div style={styles.kpiBoxGreen}>
                        <div style={styles.kpiLabelGreen}>TOTAL RETURNED (CR)</div>
                        <div style={styles.kpiValGreen}>
                          -{stockLedgerSummary?.total_credit_qty || 0}
                        </div>
                      </div>
                      <div style={styles.kpiBoxBlue}>
                        <div style={styles.kpiLabelBlue}>NET HOLDING BALANCE</div>
                        <div style={styles.kpiValBlue}>
                          {stockLedgerSummary?.closing_balance_qty || 0} <span style={styles.kpiUnitText}>Containers</span>
                        </div>
                      </div>
                    </div>

                    <DataTable
                      columns={stockLedgerColumns}
                      onRowClick={() => {}}
                      data={stockLedgerEntries}
                      searchVal={stockLedgerSearch}
                      setSearchVal={setStockLedgerSearch}
                      pageSize={stockLedgerPageSize}
                      setPageSize={setStockLedgerPageSize}
                      currentPage={stockLedgerPage}
                      setCurrentPage={setStockLedgerPage}
                      totalItems={stockLedgerEntries.length}
                      loading={stockLedgerLoading}
                      onRefresh={fetchStockLedger}
                    />
                  </div>
                </div>
              )}

              {/* UPDATES TAB */}
              {activeTab === 'updates' && (
                <div style={styles.infoCard} className="fade-in">
                  <h4 style={styles.cardHeaderTitle}>Audit Timeline Updates Log</h4>
                  
                  <div style={styles.timelineStack}>
                    {(activitiesMap[selectedOrg.id] || []).map((act, index) => (
                      <div key={act.id} style={styles.timelineItemRow}>
                        <div style={styles.timelineLeftCol}>
                          <div style={styles.timelineIconWrap}>
                            <Activity size={14} />
                          </div>
                          {index !== (activitiesMap[selectedOrg.id] || []).length - 1 && (
                            <div style={styles.timelineConnectorLine} />
                          )}
                        </div>

                        <div style={styles.timelineBodyCard}>
                          <div style={styles.timelineBodyHeader}>
                            <span style={styles.timelineTypeTitle}>{act.type}</span>
                            <span style={styles.timelineTimestamp}>{act.date} {act.time}</span>
                          </div>
                          <p style={styles.timelineDescText}>{act.description}</p>
                          <span style={styles.timelineUserText}>Modified by: {act.user}</span>
                        </div>
                      </div>
                    ))}
                  </div>

                </div>
              )}
    </>
  );
};
