const LEAST_PIVOT = 1e-12;

// Solves a symmetric system in place (Cholesky without the square roots);
// the answer comes back in `rhs`.
function system_solve(matrix, rhs, n)
{
    for (let i = 0; i < n; ++i) {
        for (let j = 0; j < i; ++j) {
            let sum = matrix[i*n + j];

            if (sum === 0) {
                continue;
            }
            const factor = sum/matrix[j*n + j];
            for (let k = j + 1; k <= i; ++k) {
                sum = matrix[k*n + j];
                if (sum !== 0) {
                    matrix[i*n + k] -= factor*sum;
                }
            }
            rhs[i] -= factor*rhs[j];
        }
        if (matrix[i*n + i] < LEAST_PIVOT) {
            matrix[i*n + i] = LEAST_PIVOT;
        }
    }
    for (let i = n - 1; i >= 0; --i) {
        let sum = rhs[i];

        for (let k = i + 1; k < n; ++k) {
            sum -= matrix[k*n + i]*rhs[k];
        }
        rhs[i] = sum/matrix[i*n + i];
    }
}

export default system_solve;
